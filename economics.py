"""Сценарии для одной точки за месяц. Все ставки задаются в рублях."""
from argparse import ArgumentParser
from dataclasses import dataclass
from math import ceil, floor


@dataclass(frozen=True)
class Model:
    price: float = 150
    minute: float = 10
    coordination: float = 1500
    equipment: float = 30000
    months: int = 24
    service: float = 3000
    unloading: float = 10
    station_minutes: float = 1

    def unit(self, minutes, station=False):
        net = self.price / 1.22 - self.price * 0.027
        # Доплата курьеру, пакет, гигиена и поддержка.
        return net - 30 - 10 - 10 - self.minute * minutes - (self.unloading if station else 0)

    @property
    def fixed(self):
        return self.service + self.equipment / self.months

    def result(self, volume, minutes, station=False):
        duration = self.station_minutes if station else minutes
        return volume * self.unit(duration, station) - self.coordination - (self.fixed if station else 0)

    def break_even(self, minutes, station=False):
        unit = self.unit(self.station_minutes if station else minutes, station)
        cost = self.coordination + (self.fixed if station else 0)
        return ceil(cost / unit) if unit > 0 else None

    def crossover(self, minutes):
        """Первый объём, при котором станция строго выгоднее прямого пути."""
        saving = (minutes - self.station_minutes) * self.minute - self.unloading
        return floor(self.fixed / saving) + 1 if saving > 0 else None

    def payback(self, volume, minutes):
        saving = (minutes - self.station_minutes) * self.minute - self.unloading
        cash = volume * saving - self.service
        return self.equipment / cash if cash > 0 else None


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--volume", type=int, default=60)
    parser.add_argument("--price", type=float, default=150)
    parser.add_argument("--minute", type=float, default=10)
    parser.add_argument("--unloading", type=float, default=10)
    args = parser.parse_args()
    if min(vars(args).values()) < 0:
        parser.error("Параметры должны быть неотрицательными")
    m = Model(price=args.price, minute=args.minute, unloading=args.unloading)
    for name, duration, box in [('Дом А', 3, False), ('Дом Б', 5, False), ('Drop Box', 1, True)]:
        print(f"{name:10} {m.result(args.volume, duration, box):+9.2f} ₽/мес.   Порог оплат: {m.break_even(duration, box) or 'нет'}")
        if not box:
            months = m.payback(args.volume, duration)
            print("  Станция выгоднее с", m.crossover(duration) or "—", "оплат. Возврат вложений, мес.", round(months, 1) if months else "—")
