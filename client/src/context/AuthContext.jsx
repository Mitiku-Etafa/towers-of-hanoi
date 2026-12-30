import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("hanoi_user"));
    } catch {
      return null;
    }
  });

  function register(name, email, password) {
    const users = JSON.parse(localStorage.getItem("hanoi_users") || "[]");

    if (users.some((item) => item.email === email)) {
      throw new Error("An account with this email already exists.");
    }

    const newUser = { id: Date.now(), name, email, password };
    users.push(newUser);

    localStorage.setItem("hanoi_users", JSON.stringify(users));

    const session = { id: newUser.id, name, email };
    localStorage.setItem("hanoi_user", JSON.stringify(session));
    setUser(session);
  }

  function login(email, password) {
    const users = JSON.parse(localStorage.getItem("hanoi_users") || "[]");

    const found = users.find(
      (item) => item.email === email && item.password === password
    );

    if (!found) {
      throw new Error("Invalid email or password.");
    }

    const session = {
      id: found.id,
      name: found.name,
      email: found.email,
    };

    localStorage.setItem("hanoi_user", JSON.stringify(session));
    setUser(session);
  }

  function logout() {
    localStorage.removeItem("hanoi_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
