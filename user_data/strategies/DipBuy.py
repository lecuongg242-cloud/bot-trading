"""
Chiến lược mua bằng lệnh chờ dưới đáy 24 giờ (Spot, chỉ long), nến 15 phút.

Ý tưởng: những cú cắm sâu bất thường dưới đáy trong ngày thường bật lại.
Bot luôn đặt sẵn một lệnh mua chờ (limit) ở sâu dưới đáy 24 giờ; nếu giá cắm
xuống tới đó thì lệnh khớp, sau đó bán khi giá hồi về giữa vùng dao động.

Quy tắc:
  - Biên độ ngày  = mức dao động (đỉnh - đáy) 24 giờ, lấy trung bình 7 ngày.
  - Giá đặt mua   = đáy 24 giờ - K x biên độ ngày           (K = 0,5)
  - Lệnh chờ được hủy và đặt lại mỗi nến 15 phút theo giá mới.
  - Thoát lệnh    = nến đóng cửa từ giữa vùng dao động 24 giờ trở lên.
  - Cắt lỗ        = giá giảm 15% dưới giá mua (rộng, để không bị cắt bởi dao động mạnh).

Rủi ro chính: chiến lược mua khi giá đang rơi mạnh. Nếu coin sập thật (không bật
lại), lệnh sẽ chạm cắt lỗ 15%, và khi giá rơi quá nhanh mức lỗ thực có thể lớn hơn.

Cần trong file cấu hình: "custom_price_max_distance_ratio" đủ lớn (0.6) và
"unfilledtimeout.entry" = 15 phút.
"""

from datetime import datetime

from pandas import DataFrame, Series, Timedelta, Timestamp

from freqtrade.persistence import Trade
from freqtrade.strategy import IStrategy


class DipBuy(IStrategy):
    INTERFACE_VERSION = 3

    timeframe = "15m"
    can_short = False

    # --- Tham số chiến lược -------------------------------------------------
    K = 0.5              # đặt lệnh sâu bao nhiêu lần biên độ ngày dưới đáy 24 giờ
    DAY = 96             # 96 nến 15m = 24 giờ
    RANGE_AVG = 672      # 672 nến 15m = 7 ngày, để lấy trung bình biên độ ngày

    # --- Quản lý rủi ro -------------------------------------------------------
    stoploss = -0.15
    minimal_roi = {"0": 10}  # không chốt lời theo mức cố định
    trailing_stop = False
    use_exit_signal = True
    exit_profit_only = False
    process_only_new_candles = True

    startup_candle_count = 800

    def populate_indicators(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        # shift(1): chỉ dùng đỉnh/đáy của các nến TRƯỚC nến hiện tại
        dataframe["high_24h"] = dataframe["high"].rolling(self.DAY).max().shift(1)
        dataframe["low_24h"] = dataframe["low"].rolling(self.DAY).min().shift(1)
        dataframe["day_range"] = (
            (dataframe["high_24h"] - dataframe["low_24h"]).rolling(self.RANGE_AVG).mean()
        )
        dataframe["mid_24h"] = (dataframe["high_24h"] + dataframe["low_24h"]) / 2
        dataframe["buy_price"] = dataframe["low_24h"] - self.K * dataframe["day_range"]
        return dataframe

    def populate_entry_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        # Giữ lệnh chờ khi giá đang ở nửa dưới của vùng dao động 24 giờ
        dataframe.loc[
            dataframe["day_range"].notna()
            & (dataframe["close"] < dataframe["mid_24h"])
            & (dataframe["volume"] > 0),
            ["enter_long", "enter_tag"],
        ] = (1, "limit_below_low")
        return dataframe

    def populate_exit_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe.loc[
            dataframe["close"] >= dataframe["mid_24h"],
            ["exit_long", "exit_tag"],
        ] = (1, "back_to_mid")
        return dataframe

    def custom_entry_price(
        self,
        pair: str,
        trade,
        current_time: datetime,
        proposed_rate: float,
        entry_tag: str | None,
        side: str,
        **kwargs,
    ) -> float:
        dataframe, _ = self.dp.get_analyzed_dataframe(pair, self.timeframe)
        price = dataframe.iloc[-1]["buy_price"]
        # price != price nghĩa là NaN (chưa đủ dữ liệu)
        if price != price or price <= 0:
            return proposed_rate
        return float(min(price, proposed_rate))


class DipBuyFutures5x(DipBuy):
    """Bản Futures đòn bẩy 5x (chỉ long).

    Cắt lỗ vẫn là 15% theo GIÁ, tức mỗi lần chạm cắt lỗ mất khoảng 75% ký quỹ
    của lệnh. 5x là mức cao nhất dùng được với cắt lỗ này: ở đòn bẩy cao hơn,
    giá thanh lý nằm gần hơn mức cắt lỗ.
    """

    LEVERAGE = 5.0
    stoploss = -0.15 * LEVERAGE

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
        return min(self.LEVERAGE, max_leverage)


class DipBuyFutures5xWide(DipBuyFutures5x):
    """Bản Futures 5x cho danh sách nhiều coin với tối đa 5 lệnh.

    Lệnh mua đặt sâu hơn (K = 0,7) để chỉ bắt những cú cắm mạnh nhất.
    Lưu ý: lệnh chờ chưa khớp cũng chiếm chỗ trong số lệnh tối đa, nên tại mỗi
    thời điểm bot chỉ đặt lệnh chờ trên 5 coin (theo thứ tự trong danh sách).
    """

    K = 0.7


class DipBuyFutures5xNearest(DipBuyFutures5xWide):
    """Như DipBuyFutures5xWide, nhưng ưu tiên coin đang ở gần mức mua nhất.

    Lệnh chờ chưa khớp cũng chiếm chỗ trong số lệnh tối đa, nên bot chỉ giữ
    lệnh chờ trên những coin có giá gần mức đặt mua nhất (tính theo %).
    Mỗi nến 15 phút lệnh chờ hết hạn và danh sách được xếp hạng lại.
    """

    def populate_indicators(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe = super().populate_indicators(dataframe, metadata)
        has_signal = (
            dataframe["day_range"].notna()
            & (dataframe["close"] < dataframe["mid_24h"])
            & (dataframe["volume"] > 0)
            & (dataframe["buy_price"] > 0)
        )
        distance = (dataframe["close"] / dataframe["buy_price"] - 1).where(has_signal)
        if not hasattr(self, "_distance"):
            self._distance = {}
            self._rank_cache = {}
        self._distance[metadata["pair"]] = Series(distance.values, index=dataframe["date"])
        self._rank_cache = {}
        return dataframe

    def _distances_at(self, current_time: datetime) -> dict:
        """Khoảng cách tới mức mua của từng coin, tại nến đã đóng gần nhất."""
        candle = Timestamp(current_time) - Timedelta(minutes=15)
        if candle not in self._rank_cache:
            row = {}
            for pair, series in self._distance.items():
                pos = series.index.searchsorted(candle, side="right") - 1
                if pos >= 0 and candle - series.index[pos] < Timedelta(minutes=15):
                    value = series.iloc[pos]
                    if value == value:
                        row[pair] = float(value)
            self._rank_cache[candle] = row
        return self._rank_cache[candle]

    def confirm_trade_entry(
        self,
        pair: str,
        order_type: str,
        amount: float,
        rate: float,
        time_in_force: str,
        current_time: datetime,
        entry_tag: str | None,
        side: str,
        **kwargs,
    ) -> bool:
        distances = self._distances_at(current_time)
        if pair not in distances:
            return False
        filled = {
            t.pair for t in Trade.get_trades_proxy(is_open=True) if t.nr_of_successful_entries > 0
        }
        free_slots = int(self.config["max_open_trades"]) - len(filled)
        ranked = sorted((p for p in distances if p not in filled), key=distances.get)
        return pair in ranked[: max(free_slots, 0)]

