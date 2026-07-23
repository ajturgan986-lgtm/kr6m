import { useQuery } from "@tanstack/react-query";
import { Card, Typography, List, Spin, Empty, Tag, Divider } from "antd";
import { Link } from "react-router-dom";
import { ordersApi } from "../api/axios";

const { Title, Text } = Typography;

const normalizeOrders = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.orders)) return response.orders;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.items)) return response.items;
  return [];
};

const normalizeOrderItems = (order) => {
  if (Array.isArray(order?.items)) return order.items;
  if (Array.isArray(order?.products)) return order.products;
  return [];
};

const getOrderTotal = (order, items) => {
  if (typeof order?.totalPrice === "number") return order.totalPrice;
  if (typeof order?.total === "number") return order.total;

  return items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("ru-RU");
};

const formatPrice = (value) => {
  const numericValue = Number(value);
  if (Number.isNaN(numericValue)) return "0 сом";

  return `${numericValue.toLocaleString("ru-RU")} сом`;
};

export function Orders() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      try {
        const { data } = await ordersApi.get("/orders");
        return data;
      } catch (requestError) {
        if (requestError?.response?.status === 401) {
          return JSON.parse(localStorage.getItem("shop-orders") || "[]");
        }

        throw requestError;
      }
    },
    retry: false,
  });

  const orders = normalizeOrders(data);

  if (isLoading) {
    return (
      <div className="page">
        <Spin size="large" tip="Загрузка заказов..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <Card>
          <Title level={4}>Не удалось загрузить заказы</Title>
          <Text type="secondary">Попробуйте обновить страницу позже.</Text>
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <Title level={2}>Мои заказы</Title>

      {orders.length === 0 ? (
        <Empty description="У вас пока нет оформленных заказов" />
      ) : (
        <List
          dataSource={orders}
          renderItem={(order) => {
            const orderItems = normalizeOrderItems(order);
            const total = getOrderTotal(order, orderItems);

            return (
              <List.Item>
                <Card style={{ width: "100%" }}>
                  <Divider orientation="left">
                    Заказ №{order.id ?? order.orderId ?? "—"}
                  </Divider>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(200px, 1fr))",
                      gap: 12,
                    }}
                  >
                    <div>
                      <Text strong>Дата:</Text>
                      <div>{formatDate(order.createdAt ?? order.date)}</div>
                    </div>

                    <div>
                      <Text strong>Статус:</Text>
                      <div>
                        <Tag color="processing">
                          {order.status ?? "В обработке"}
                        </Tag>
                      </div>
                    </div>

                    <div>
                      <Text strong>Итог:</Text>
                      <div>{formatPrice(total)}</div>
                    </div>
                  </div>

                  <Divider />

                  <List
                    size="small"
                    dataSource={orderItems}
                    renderItem={(item) => (
                      <List.Item>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            width: "100%",
                            gap: 12,
                          }}
                        >
                          <span>
                            {item.name ?? item.productId ?? "Товар"} ×{" "}
                            {item.quantity ?? 1}
                          </span>
                          <span>{formatPrice(item.price ?? 0)}</span>
                        </div>
                      </List.Item>
                    )}
                  />
                </Card>
              </List.Item>
            );
          }}
        />
      )}
    </div>
  );
}
