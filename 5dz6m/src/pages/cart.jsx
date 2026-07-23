import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useCartStore } from "../store/cart-store";
import { ordersApi } from "../api/axios";
import {
  List,
  Card,
  Typography,
  Button,
  Space,
  Image,
  Flex,
  Spin,
  Divider,
  Form,
  Input,
  message,
} from "antd";
import { DeleteOutlined, MinusOutlined, PlusOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;
const { TextArea } = Input;

const formatPrice = (value) => {
  const numericValue = Number(String(value).replace(/[^0-9.]/g, ""));
  if (Number.isNaN(numericValue)) return "0 сом";
  return `${numericValue.toLocaleString("ru-RU")} сом`;
};

const persistLocalOrder = (payload, total) => {
  const savedOrders = JSON.parse(localStorage.getItem("shop-orders") || "[]");

  const nextOrder = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    status: "В обработке",
    totalPrice: total,
    items: payload.items,
    deliveryAddress: payload.deliveryAddress,
    comment: payload.comment,
  };

  localStorage.setItem(
    "shop-orders",
    JSON.stringify([nextOrder, ...savedOrders]),
  );
};

export function Cart() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [comment, setComment] = useState("");

  const validationRules = [
    {
      required: true,
      message: "Поле обязательно для заполнения",
    },
  ];

  const {
    products,
    isLoading,
    removeFromCart,
    deletePending,
    increaseQty,
    decreaseQty,
    clearCart,
    clearPending,
  } = useCartStore();

  const normalizedItems = useMemo(
    () =>
      products.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        price: Number(String(item.price).replace(/[^0-9.]/g, "")),
      })),
    [products],
  );

  const total = products.reduce(
    (sum, item) =>
      sum + Number(String(item.price).replace(/[^0-9.]/g, "")) * item.quantity,
    0,
  );

  const isFormValid =
    deliveryAddress.trim().length > 0 && normalizedItems.length > 0;

  const { mutate: createOrder, isPending: sendOrderPending } = useMutation({
    mutationFn: async () => {
      const payload = {
        items: normalizedItems,
        deliveryAddress: deliveryAddress.trim(),
        comment: comment.trim(),
      };

      try {
        const { data } = await ordersApi.post("/orders", payload);
        return { data, payload };
      } catch (error) {
        if (error?.response?.status === 401) {
          return { localOnly: true, payload };
        }

        throw error;
      }
    },
    onSuccess: async (result) => {
      await clearCart();

      if (result?.localOnly) {
        persistLocalOrder(result.payload, total);
      }

      message.success("Заказ успешно оформлен");
      navigate("/orders");
    },
    onError: (error) => {
      const status = error?.response?.status;
      const serverMessage = error?.response?.data?.message;

      if (status === 400 && serverMessage) {
        message.error(serverMessage);
        return;
      }

      message.error(
        "Не удалось оформить заказ. Проверьте данные и попробуйте снова.",
      );
    },
  });

  const handleCreateOrder = () => {
    if (!isFormValid) return;
    createOrder();
  };

  if (isLoading)
    return (
      <Flex justify="center" align="center" style={{ minHeight: "60vh" }}>
        <Spin size="large" tip="Загрузка корзины..." />
      </Flex>
    );

  return (
    <div className="cart-page">
      <div className="cart-page__header">
        <Title level={2} className="cart-page__title">
          Корзина
        </Title>
        <Text className="cart-page__subtitle">
          Здесь собраны все выбранные товары. Вы можете менять количество и
          удалять позиции.
        </Text>
      </div>

      <List
        dataSource={products}
        locale={{
          emptyText: <div style={{ padding: "40px 0" }}>Корзина пуста</div>,
        }}
        renderItem={(item) => (
          <List.Item style={{ padding: "10px 0", border: "none" }}>
            <Card hoverable className="cart-item-card">
              <Flex
                justify="space-between"
                align="center"
                wrap="wrap"
                gap="middle"
              >
                <Space size="middle">
                  <Image
                    src={item.picture}
                    width={84}
                    height={84}
                    className="cart-item__image"
                    preview={false}
                  />

                  <div>
                    <Title level={5} style={{ margin: 0 }}>
                      {item.name}
                    </Title>
                    <Text type="secondary">{item.price}</Text>
                  </div>
                </Space>

                <Space size="large">
                  <Space.Compact size="middle">
                    <Button
                      icon={<MinusOutlined />}
                      onClick={() => decreaseQty(item)}
                      disabled={item.quantity <= 1}
                    />
                    <Button style={{ width: 45, cursor: "default" }} disabled>
                      {item.quantity}
                    </Button>
                    <Button
                      icon={<PlusOutlined />}
                      onClick={() => increaseQty(item)}
                    />
                  </Space.Compact>

                  <Text strong style={{ minWidth: 90, textAlign: "right" }}>
                    {formatPrice(
                      Number(String(item.price).replace(/[^0-9.]/g, "")) *
                        item.quantity,
                    )}
                  </Text>

                  <Button
                    danger
                    type="primary"
                    icon={<DeleteOutlined />}
                    onClick={() => removeFromCart(item.id)}
                    loading={deletePending(item.id)}
                    style={{ minWidth: 44 }}
                  />
                </Space>
              </Flex>
            </Card>
          </List.Item>
        )}
      />

      {products.length > 0 && (
        <Card className="cart-page__summary" style={{ marginTop: 24 }}>
          <Flex justify="space-between" align="center">
            <Text style={{ fontSize: 18 }}>Итого к оплате:</Text>
            <Title level={3} style={{ margin: 0 }}>
              {formatPrice(total)}
            </Title>
          </Flex>

          <Divider />

          <Form
            form={form}
            layout="vertical"
            onFinish={handleCreateOrder}
            style={{ marginTop: 12 }}
          >
            <Form.Item
              label="Адрес доставки"
              name="deliveryAddress"
              rules={validationRules}
              validateStatus={deliveryAddress.trim() ? "success" : "error"}
              help={
                deliveryAddress.trim() ? "" : "Поле обязательно для заполнения"
              }
              required
            >
              <Input
                placeholder="Например: г. Бишкек, ул. Киевская 120"
                value={deliveryAddress}
                onChange={(event) => {
                  setDeliveryAddress(event.target.value);
                  form.setFieldValue("deliveryAddress", event.target.value);
                }}
              />
            </Form.Item>

            <Form.Item
              label="Комментарий"
              name="comment"
              help="Необязательное поле"
            >
              <TextArea
                rows={4}
                placeholder="Позвонить за час"
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                  form.setFieldValue("comment", event.target.value);
                }}
              />
            </Form.Item>

            <Button
              type="primary"
              size="large"
              block
              htmlType="submit"
              disabled={!isFormValid || sendOrderPending || clearPending}
              loading={sendOrderPending}
            >
              {sendOrderPending ? "Отправка..." : "Оформить заказ"}
            </Button>
          </Form>
        </Card>
      )}
    </div>
  );
}
