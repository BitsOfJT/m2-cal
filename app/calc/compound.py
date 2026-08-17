from __future__ import annotations


def compound_series(
    amount: float,
    rates: list[float],
    years: list[int],
    start_year: int,
    end_year: int,
) -> dict[str, list]:
    try:
        start_idx = years.index(start_year)
        end_idx = years.index(end_year)
    except ValueError as exc:
        raise ValueError("Invalid year range") from exc
    if end_idx < start_idx:
        raise ValueError("Invalid year range")

    out_years = years[start_idx : end_idx + 1]
    values: list[float] = [round(amount)]
    current = float(amount)

    for i in range(start_idx, end_idx):
        current *= 1 + rates[i] / 100
        values.append(round(current))

    return {"years": list(out_years), "values": values}
