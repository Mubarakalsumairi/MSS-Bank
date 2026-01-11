import { default as waiter } from "./index";

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  password: string;
  image: string;
}

export const login = async (payload: LoginPayload) => {
  const { data } = await waiter.post("/api/auth/login", payload);
  return data;
};

export const register = async (payload: RegisterPayload) => {
  const formdata = new FormData();
  formdata.append("username", payload.username);
  formdata.append("password", payload.password);
  formdata.append("image", {
    uri: payload.image,
    name: "profile.jpg",
    type: "image/jpeg",
  } as any);
  const { data } = await waiter.post("/api/auth/register", formdata, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return data;
};

export const getYourProfile = async () => {
  const { data } = await waiter.get("/api/auth/me");
  return data;
};

export const getAllUsers = async () => {
  const { data } = await waiter.get("/api/users");
  return data;
};

export const getUserByID = async (id: string) => {
  const { data } = await waiter.get(`/api/auth/users/${id}`);
  return data;
};

export const updateProfileImage = async (image: string) => {
  const { data } = await waiter.put("/api/auth/profile", { image });
  return data;
};
