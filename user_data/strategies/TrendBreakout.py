"""
Chiến lược bám xu hướng theo điểm phá vỡ (Donchian breakout), nến 15 phút.

Ý tưởng:
  1. Xác định xu hướng lớn trên nến 4h bằng hai đường trung bình giá (EMA 50 và EMA 150):
       - TĂNG: giá > EMA chậm và EMA nhanh > EMA chậm
       - GIẢM: ngược lại
  2. Vào lệnh khi giá PHÁ VỠ theo đúng chiều xu hướng:
       - Long : xu hướng tăng và nến 15m đóng cửa cao hơn đỉnh của 24 giờ trước đó
       - Short: xu hướng giảm và nến 15m đóng cửa thấp hơn đáy của 24 giờ trước đó (chỉ Futures)
  3. Thoát lệnh khi giá quay đầu:
       - Long : nến đóng cửa thấp hơn đáy của 12 giờ trước đó
       - Short: nến đóng cửa cao hơn đỉnh của 12 giờ trước đó
     hoặc khi chạm stoploss (giá đi ngược 5%).

Đặc điểm: tỷ lệ thắng thấp (khoảng 30-45%) nhưng lệnh thắng lớn hơn lệnh thua.
Lãi khi thị trường có xu hướng rõ, lỗ dần khi thị trường đi ngang.

Hai lớp:
  - TrendBreakout         -> Spot (chỉ long)
  - TrendBreakoutFutures  -> Futures (long + short, đòn bẩy 2x)
"""

from datetime import datetime

import talib.abstract as ta
from pandas import DataFrame

from freqtrade.persistence import Trade
from freqtrade.strategy import IStrategy, informative, stoploss_from_open

# Cắt lỗ khi GIÁ đi ngược 5% (chưa nhân đòn bẩy)
PRICE_STOPLOSS = 0.05


class TrendBreakout(IStrategy):
    INTERFACE_VERSION = 3

    timeframe = "15m"
    can_short = False
    LEVERAGE = 1.0

    # --- Tham số chiến lược -------------------------------------------------
    TREND_EMA_FAST = 50      # EMA nhanh trên nến 4h
    TREND_EMA_SLOW = 150     # EMA chậm trên nến 4h
    ENTRY_WINDOW = 96        # 96 nến 15m = 24 giờ: đỉnh/đáy dùng để vào lệnh
    EXIT_WINDOW = 48         # 48 nến 15m = 12 giờ: đáy/đỉnh dùng để thoát lệnh

    # --- Quản lý rủi ro -------------------------------------------------------
    stoploss = -PRICE_STOPLOSS * LEVERAGE
    minimal_roi = {"0": 10}  # không chốt lời theo mức cố định: để lệnh thắng chạy
    trailing_stop = False
    use_exit_signal = True
    exit_profit_only = False
    process_only_new_candles = True

    # EMA 150 trên nến 4h cần 600 giờ = 2400 nến 15m để ổn định
    startup_candle_count = 2400

    @property
    def protections(self):
        return [
            # Nghỉ 2 nến (30 phút) sau mỗi lệnh trên cùng một cặp
            {"method": "CooldownPeriod", "stop_duration_candles": 2},
            # 3 lần dính stoploss trong 24h -> ngừng mở lệnh 12h
            {
                "method": "StoplossGuard",
                "lookback_period_candles": 96,
                "trade_limit": 3,
                "stop_duration_candles": 48,
                "only_per_pair": False,
            },
            # Vốn sụt quá 20% trong 30 ngày -> ngừng mở lệnh 7 ngày
            {
                "method": "MaxDrawdown",
                "calculation_mode": "equity",
                "lookback_period_candles": 2880,
                "trade_limit": 5,
                "stop_duration_candles": 672,
                "max_allowed_drawdown": 0.20,
            },
        ]

    # --- Chỉ báo --------------------------------------------------------------
    @informative("4h")
    def populate_indicators_4h(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe["ema_fast"] = ta.EMA(dataframe, timeperiod=self.TREND_EMA_FAST)
        dataframe["ema_slow"] = ta.EMA(dataframe, timeperiod=self.TREND_EMA_SLOW)
        return dataframe

    def populate_indicators(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        # shift(1): chỉ dùng đỉnh/đáy của các nến TRƯỚC nến hiện tại
        dataframe["entry_high"] = dataframe["high"].rolling(self.ENTRY_WINDOW).max().shift(1)
        dataframe["entry_low"] = dataframe["low"].rolling(self.ENTRY_WINDOW).min().shift(1)
        dataframe["exit_low"] = dataframe["low"].rolling(self.EXIT_WINDOW).min().shift(1)
        dataframe["exit_high"] = dataframe["high"].rolling(self.EXIT_WINDOW).max().shift(1)

        dataframe["uptrend"] = (dataframe["close_4h"] > dataframe["ema_slow_4h"]) & (
            dataframe["ema_fast_4h"] > dataframe["ema_slow_4h"]
        )
        dataframe["downtrend"] = (dataframe["close_4h"] < dataframe["ema_slow_4h"]) & (
            dataframe["ema_fast_4h"] < dataframe["ema_slow_4h"]
        )
        return dataframe

    # --- Tín hiệu vào lệnh ----------------------------------------------------
    def populate_entry_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe.loc[
            dataframe["uptrend"]
            & (dataframe["close"] > dataframe["entry_high"])
            & (dataframe["volume"] > 0),
            ["enter_long", "enter_tag"],
        ] = (1, "breakout_long")

        if self.can_short:
            dataframe.loc[
                dataframe["downtrend"]
                & (dataframe["close"] < dataframe["entry_low"])
                & (dataframe["volume"] > 0),
                ["enter_short", "enter_tag"],
            ] = (1, "breakout_short")

        return dataframe

    # --- Tín hiệu thoát lệnh --------------------------------------------------
    def populate_exit_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe.loc[
            dataframe["close"] < dataframe["exit_low"],
            ["exit_long", "exit_tag"],
        ] = (1, "trail_low")

        if self.can_short:
            dataframe.loc[
                dataframe["close"] > dataframe["exit_high"],
                ["exit_short", "exit_tag"],
            ] = (1, "trail_high")

        return dataframe


class TrendBreakoutFutures(TrendBreakout):
    """Bản Futures: thêm short, đòn bẩy 2x.

    Một số hợp đồng (ETH, LINK, LTC...) có giá trị lệnh tối thiểu 20 USDT, lớn hơn
    mức bot đặt ở 2x. Với các cặp đó bot dùng 3x để đủ mức tối thiểu.

    Mức cắt lỗ luôn là 5% theo GIÁ, bất kể đòn bẩy (xem custom_stoploss).
    """

    can_short = True
    LEVERAGE = 2.0
    HIGH_MIN_LEVERAGE = 3.0      # đòn bẩy cho cặp có giá trị lệnh tối thiểu lớn
    HIGH_MIN_NOTIONAL = 20.0     # ngưỡng "lớn" (USDT)

    # Mức cắt lỗ xa nhất có thể (5% giá ở đòn bẩy cao nhất); custom_stoploss
    # siết lại đúng 5% theo giá cho từng lệnh.
    stoploss = -PRICE_STOPLOSS * HIGH_MIN_LEVERAGE
    use_custom_stoploss = True

    def leverage(
        self,
        pair: str,
        current_time: datetime,
        current_rate: float,
        proposed_leverage: float,
        max_leverage: float,
        entry_tag: str | None,
        side: str,
        **kwargs,
    ) -> float:
        market = self.dp.market(pair) or {}
        min_notional = ((market.get("limits") or {}).get("cost") or {}).get("min") or 0
        wanted = self.HIGH_MIN_LEVERAGE if min_notional >= self.HIGH_MIN_NOTIONAL else self.LEVERAGE
        return min(wanted, max_leverage)

    def custom_stoploss(
        self,
        pair: str,
        trade: Trade,
        current_time: datetime,
        current_rate: float,
        current_profit: float,
        after_fill: bool,
        **kwargs,
    ) -> float | None:
        lev = trade.leverage or 1.0
        return stoploss_from_open(
            -PRICE_STOPLOSS * lev, current_profit, is_short=trade.is_short, leverage=lev
        )


class TrendBreakoutFutures10x(TrendBreakoutFutures):
    """Bản Futures đòn bẩy 10x cho mọi cặp (thử nghiệm rủi ro cao).

    Cắt lỗ vẫn là 5% theo GIÁ, tức mỗi lần chạm stoploss mất khoảng 50% ký quỹ
    của lệnh đó. Không dùng 20x với chiến lược này: ở 20x, giá đi ngược khoảng 5%
    là bị thanh lý, trùng với mức stoploss, nên mỗi lệnh thua mất gần hết ký quỹ.
    """

    LEVERAGE = 10.0
    HIGH_MIN_LEVERAGE = 10.0
    stoploss = -PRICE_STOPLOSS * HIGH_MIN_LEVERAGE
