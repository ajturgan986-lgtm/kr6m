import { Card, Tag, Typography, Button } from "antd";
import { Link } from "react-router-dom";
import { useCategories } from "../../store/category-store";
import { useCartStore } from "../../store/cart-store";

const { Paragraph, Text, Title } = Typography;

const formatPrice = (value) => {
  const numericValue = Number(String(value).replace(/[^0-9.]/g, ""));
  if (Number.isNaN(numericValue)) return "0 сом";
  return `${numericValue.toLocaleString("ru-RU")} сом`;
};

export function ProductCard({ product }) {
  const { data } = useCategories();
  const { addToBasket, addPending, products } = useCartStore();
  const currentCategory = data?.find(
    (cat) => String(cat.value) === String(product.categorie_id),
  );

  const isInCart = products?.some((item) => item.productId === product.id);
  const categoryName = currentCategory?.label || "Без категории";

  return (
    <Link to={`/products/${product.id}`} className="product-card-link">
      <Card
        hoverable
        className="product-card"
        cover={
          <div className="product-card__image-wrapper">
            <img
              src={product.picture}
              alt={product.name}
              className="product-card__image"
            />
          </div>
        }
      >
        <Title level={5}>{product.name}</Title>

        <div className="product-card__meta">
          <Text className="product-card__price">
            {formatPrice(product.price)}
          </Text>
          <Tag>{categoryName}</Tag>
        </div>

        <Button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            addToBasket(product);
          }}
          disabled={addPending || isInCart}
          loading={addPending}
        >
          {addPending ? "Добавляем..." : "Добавить в корзину"}
        </Button>
        <Paragraph ellipsis={{ rows: 2 }}>{product.description}</Paragraph>
      </Card>
    </Link>
  );
}
