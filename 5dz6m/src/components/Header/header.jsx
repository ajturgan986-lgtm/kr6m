import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Layout,
  Menu,
  Typography,
  Button,
  Modal,
  Input,
  Space,
  Tabs,
} from "antd";
import { useLogin, useRegister } from "../../store/auth-store";
import "./header.css";

const { Header: AntHeader } = Layout;
const { Title, Text } = Typography;

export function Header() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { login, loginPending } = useLogin();
  const { register, registerisPending } = useRegister();

  const items = [
    {
      key: "home",
      label: (
        <NavLink to="/" end className="header__link">
          Главная
        </NavLink>
      ),
    },
    {
      key: "products",
      label: (
        <NavLink to="/products" className="header__link">
          Продукты
        </NavLink>
      ),
    },
    {
      key: "cart",
      label: (
        <NavLink to="/cart" className="header__link">
          Корзина
        </NavLink>
      ),
    },
    {
      key: "orders",
      label: (
        <NavLink to="/orders" className="header__link">
          Заказы
        </NavLink>
      ),
    },
  ];

  const handleSubmit = () => {
    if (activeTab === "login") {
      login({ loginOrEmail: email, password });
      return;
    }

    register({ email, password });
  };

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setActiveTab("login");
  };

  return (
    <AntHeader className="header">
      <Title level={3} className="header__title">
        PinkMarket
      </Title>

      <Menu
        theme="dark"
        mode="horizontal"
        selectable={false}
        items={items}
        className="header__menu"
      />

      <div className="header__actions">
        <Button
          className="header__auth-btn"
          onClick={() => setIsModalOpen(true)}
        >
          Войти
        </Button>
      </div>

      <Modal
        className="auth-modal"
        title={
          <div className="auth-modal__title-wrap">
            <Title level={4} className="auth-modal__title">
              Авторизация
            </Title>
            <Text className="auth-modal__subtitle">
              Войдите в аккаунт или создайте новый.
            </Text>
          </div>
        }
        open={isModalOpen}
        onCancel={() => {
          resetForm();
          setIsModalOpen(false);
        }}
        footer={null}
        centered
      >
        <Tabs
          className="auth-tabs"
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: "login",
              label: "Войти",
              children: (
                <Space direction="vertical" size="middle" className="auth-form">
                  <Input
                    className="auth-input"
                    placeholder="Email или логин"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  <Input.Password
                    className="auth-input"
                    placeholder="Пароль"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <Button
                    type="primary"
                    block
                    className="auth-submit-btn"
                    onClick={() => {
                      handleSubmit();
                      setIsModalOpen(false);
                    }}
                    loading={loginPending}
                  >
                    Войти
                  </Button>
                </Space>
              ),
            },
            {
              key: "register",
              label: "Регистрация",
              children: (
                <Space direction="vertical" size="middle" className="auth-form">
                  <Input
                    className="auth-input"
                    placeholder="Email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  <Input.Password
                    className="auth-input"
                    placeholder="Пароль"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <Button
                    type="primary"
                    block
                    className="auth-submit-btn"
                    onClick={() => {
                      handleSubmit();
                      setIsModalOpen(false);
                    }}
                    loading={registerisPending}
                  >
                    Зарегистрироваться
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Modal>
    </AntHeader>
  );
}
