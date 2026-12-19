import styles from "../page.module.css";

export type PokemonFilterValues = {
  search: string;
  minHeight: string;
  maxHeight: string;
  minWeight: string;
  maxWeight: string;
};

type PokemonFilterField = keyof PokemonFilterValues;

type PokemonFiltersProps = {
  filters: PokemonFilterValues;
  onFilterChange: (field: PokemonFilterField, value: string) => void;
};

type MeasurementRangeFilterProps = {
  title: string;
  unit: string;
  accessibleUnit: string;
  step: string;
  minValue: string;
  maxValue: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
};

function MeasurementRangeFilter({
  title,
  unit,
  accessibleUnit,
  step,
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
}: MeasurementRangeFilterProps) {
  return (
    <fieldset className={styles.rangeFilter}>
      <legend>
        {title} <span>({unit})</span>
      </legend>
      <div className={styles.rangeInputs}>
        <label className={styles.rangeField}>
          Min
          <input
            type="number"
            min="0"
            step={step}
            value={minValue}
            onChange={(event) => onMinChange(event.target.value)}
            aria-label={`Minimum ${title.toLowerCase()} in ${accessibleUnit}`}
          />
        </label>
        <label className={styles.rangeField}>
          Max
          <input
            type="number"
            min="0"
            step={step}
            value={maxValue}
            onChange={(event) => onMaxChange(event.target.value)}
            aria-label={`Maximum ${title.toLowerCase()} in ${accessibleUnit}`}
          />
        </label>
      </div>
    </fieldset>
  );
}

export function PokemonFilters({
  filters,
  onFilterChange,
}: PokemonFiltersProps) {
  return (
    <div className={styles.searchToolbar}>
      <label className={styles.searchBox}>
        <svg
          aria-hidden="true"
          className={styles.searchIcon}
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.3 4.3" />
        </svg>
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onFilterChange("search", event.target.value)}
          placeholder="Search by name or number"
          aria-label="Search Pokémon by name or number"
        />
      </label>

      <div className={styles.measurementFilters}>
        <MeasurementRangeFilter
          title="Height"
          unit="cm"
          accessibleUnit="centimeters"
          step="1"
          minValue={filters.minHeight}
          maxValue={filters.maxHeight}
          onMinChange={(value) => onFilterChange("minHeight", value)}
          onMaxChange={(value) => onFilterChange("maxHeight", value)}
        />
        <MeasurementRangeFilter
          title="Weight"
          unit="kg"
          accessibleUnit="kilograms"
          step="0.1"
          minValue={filters.minWeight}
          maxValue={filters.maxWeight}
          onMinChange={(value) => onFilterChange("minWeight", value)}
          onMaxChange={(value) => onFilterChange("maxWeight", value)}
        />
      </div>
    </div>
  );
}
