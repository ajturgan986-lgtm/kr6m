import { useMutation } from "@tanstack/react-query";
import { classicApi, ordersApi } from "../api/axios";
import { useNavigate } from "react-router-dom";

const saveAuthToken = (data) => {
  const token =
    data?.token ||
    data?.accessToken ||
    data?.data?.token ||
    data?.data?.accessToken;

  if (token) {
    localStorage.setItem("shop-token", token);
  }
};

export const useLogin = () => {
  const navigate = useNavigate();

  const { mutate, isPending } = useMutation({
    mutationFn: async (payload) => {
      const { data } = await ordersApi.post("/auth/sign-in", {
        loginOrEmail: payload.loginOrEmail || payload.email,
        password: payload.password,
      });

      saveAuthToken(data);
      return data;
    },
    onSuccess: () => navigate("/orders"),
  });

  return {
    login: mutate,
    loginPending: isPending,
  };
};

export const useRegister = () => {
  const navigate = useNavigate();

  const { mutate, isPending } = useMutation({
    mutationFn: async (payload) => {
      const { data } = await classicApi.post("/users", payload);
      return data;
    },
    onSuccess: () => navigate("/"),
  });
  return {
    register: mutate,
    registerisPending: isPending,
  };
};
