import api from "./axios";

export const register = async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
};

export const login = async ({ email, password }) => {
    const formData = new URLSearchParams();

    // OAuth2PasswordRequestForm expects "username"
    formData.append("username", email);

    formData.append("password", password);

    const response = await api.post(
        "/auth/login",
        formData,
        {
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
        }
    );

    return response.data;
};


export const getCurrentUser = async () => {
    const response = await api.get("/users/me");
    return response.data;
};