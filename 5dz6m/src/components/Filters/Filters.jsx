import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useFiltersStore } from "../../store/use-filters";
import { useCategories } from "../../hooks/use-categories";

export function Filters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    search,
    categoryId,
    minPrice,
    maxPrice,
    setSearch,
    setCategoryId,
    setMinPrice,
    setMaxPrice,
    resetFilters,
  } = useFiltersStore();

  const { data } = useCategories();

  useEffect(() => {
    const nextSearch = searchParams.get("search") || "";
    const nextCategoryId = searchParams.get("category");
    const nextMinPrice = searchParams.get("minPrice") || "";
    const nextMaxPrice = searchParams.get("maxPrice") || "";

    setSearch(nextSearch);
    setCategoryId(nextCategoryId ? Number(nextCategoryId) : null);
    setMinPrice(nextMinPrice);
    setMaxPrice(nextMaxPrice);
  }, [searchParams, setSearch, setCategoryId, setMinPrice, setMaxPrice]);

  const updateQueryParams = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);

    if (value === "" || value === null || value === undefined) {
      nextParams.delete(key);
    } else {
      nextParams.set(key, String(value));
    }

    setSearchParams(nextParams, { replace: true });
  };

  const handleCategoryClick = (value) => {
    const nextCategoryId = String(categoryId) === String(value) ? null : value;
    setCategoryId(nextCategoryId);
    updateQueryParams("category", nextCategoryId);
  };

  return (
    <div className="wrapper">
      <input
        type="text"
        placeholder="Искать товар..."
        value={search}
        onChange={(e) => {
          const value = e.target.value;
          setSearch(value);
          updateQueryParams("search", value);
        }}
      />

      <div className="categories">
        {data?.map((item) => (
          <button
            key={item.value}
            className={
              String(categoryId) === String(item.value) ? "active" : ""
            }
            onClick={() => handleCategoryClick(item.value)}
          >
            {item.label}
          </button>
        ))}

        <div className="price-range">
          <input
            type="number"
            min="0"
            placeholder="Мин. цена"
            value={minPrice}
            onChange={(e) => {
              const value = e.target.value;
              setMinPrice(value);
              updateQueryParams("minPrice", value);
            }}
          />
          <input
            type="number"
            min="0"
            placeholder="Макс. цена"
            value={maxPrice}
            onChange={(e) => {
              const value = e.target.value;
              setMaxPrice(value);
              updateQueryParams("maxPrice", value);
            }}
          />
        </div>

        <button
          onClick={() => {
            resetFilters();
            setSearchParams({}, { replace: true });
          }}
        >
          Очистить фильтры
        </button>
      </div>
    </div>
  );
}
