import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { classicApi } from "../api/axios";

export const useCartStore = () => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const { data } = await classicApi.get("/cart");
      return data;
    },
  });

  const invalidateCart = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["cart"],
      refetchType: "active",
    });
  };

  const { mutate: addToBasket, isPending: addPending } = useMutation({
    mutationFn: async (product) => {
      const cartItems = queryClient.getQueryData(["cart"]) || [];
      const existing = cartItems.find((item) => item.productId === product.id);

      if (existing) {
        return classicApi.patch(`/cart/${existing.id}`, {
          quantity: existing.quantity + 1,
        });
      }

      return classicApi.post("/cart", {
        productId: product.id,
        name: product.name,
        price: product.price,
        picture: product.picture,
        quantity: 1,
      });
    },
    onSuccess: async () => {
      await invalidateCart();
    },
  });

  const increaseQty = async (item) => {
    await classicApi.patch(`/cart/${item.id}`, {
      quantity: item.quantity + 1,
    });
    await invalidateCart();
  };

  const decreaseQty = async (item) => {
    if (item.quantity === 1) {
      await classicApi.delete(`/cart/${item.id}`);
    } else {
      await classicApi.patch(`/cart/${item.id}`, {
        quantity: item.quantity - 1,
      });
    }
    await invalidateCart();
  };

  const {
    mutate: removeFromCart,
    isPending: deletePending,
    variables,
  } = useMutation({
    mutationFn: async (id) => {
      await classicApi.delete(`/cart/${id}`);
    },
    onSuccess: async () => {
      await invalidateCart();
    },
  });

  const { mutateAsync: clearCart, isPending: clearPending } = useMutation({
    mutationFn: async () => {
      const cartItems = queryClient.getQueryData(["cart"]) || [];

      await Promise.all(
        cartItems.map((item) => classicApi.delete(`/cart/${item.id}`)),
      );
    },
    onSuccess: async () => {
      await invalidateCart();
    },
  });

  return {
    products: data || [],
    isLoading,

    addToBasket,
    addPending,

    increaseQty,
    decreaseQty,

    removeFromCart,
    deletePending: (id) => deletePending && id === variables,

    clearCart,
    clearPending,
  };
};
