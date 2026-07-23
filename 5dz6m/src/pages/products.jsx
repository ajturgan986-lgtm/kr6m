import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useProductsStore } from "../store/products-store.js";
import { useDebounce } from "../hooks/debouns.js";
import { ProductCard } from "../components/Product-cart/Product-cart.jsx";
import { Filters } from "../components/Filters/Filters.jsx";
import { Col, Row, Typography } from "antd";

const { Text } = Typography;

export function Products() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const categoryId = searchParams.get("category");
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";

  const debouncedSearch = useDebounce(search, 500);
  const { data, isLoading, error } = useProductsStore({
    name: debouncedSearch ? `*${debouncedSearch}` : undefined,
    categorie_id: categoryId || undefined,
  });

  const filteredProducts = useMemo(() => {
    if (!data) return [];

    return data.filter((product) => {
      const price = Number(String(product.price).replace(/[^0-9.]/g, ""));

      if (Number.isNaN(price)) {
        return false;
      }

      if (minPrice && price < Number(minPrice)) {
        return false;
      }

      if (maxPrice && price > Number(maxPrice)) {
        return false;
      }

      return true;
    });
  }, [data, minPrice, maxPrice]);

  if (isLoading) {
    return <div className="page">Загрузка продуктов...</div>;
  }

  return (
    <div className="page page-products">
      <div className="page-products__hero">
        <div>
          <div className="page-products__hero-badge">
            ✨ Новые товары каждый день
          </div>
          <h1>Найдите то, что идеально подойдёт вам</h1>
          <p>
            Выбирайте из красивых карточек, удобной сортировки и быстрых
            фильтров.
          </p>
        </div>
        <div className="page-products__hero-card">
          <strong>{filteredProducts.length} товаров</strong>
          <span>Подберите лучший вариант за пару кликов</span>
        </div>
      </div>

      <Filters />

      {error && (
        <Text type="danger" className="page-products__error">
          {error}
        </Text>
      )}

      <Row gutter={[24, 24]}>
        {filteredProducts.map((product) => (
          <Col key={product.id} xs={24} sm={12} md={8} lg={6}>
            <ProductCard product={product} />
          </Col>
        ))}
      </Row>
    </div>
  );
}
