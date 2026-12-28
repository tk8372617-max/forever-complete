import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getCustomer, loginCustomer, registerCustomer, logoutCustomer } from "../api";

const CustomerContext = createContext(null);
export const useCustomer = () => useContext(CustomerContext);

export default function CustomerProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const generation = useRef(0);

  const refresh = useCallback(async () => {
    const version = ++generation.current;
    setLoading(true);
    setSessionError("");
    try {
      const result = await getCustomer();
      if (generation.current === version) setCustomer(result);
    } catch (error) {
      if (generation.current === version) {
        setCustomer(null);
        if (error.status !== 401) setSessionError("Unable to connect to the account server. Please try again.");
      }
    } finally {
      if (generation.current === version) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const requestGeneration = generation;
    return () => { requestGeneration.current++; };
  }, [refresh]);

  const authenticate = async (data, register) => {
    const result = await (register ? registerCustomer(data) : loginCustomer(data));
    generation.current++;
    setCustomer(result);
    setSessionError("");
    setLoading(false);
    return result;
  };

  const logout = async () => {
    await logoutCustomer();
    generation.current++;
    setCustomer(null);
    setSessionError("");
    setLoading(false);
  };

  return (
    <CustomerContext.Provider value={{ customer, loading, sessionError, refresh, authenticate, logout }}>
      {children}
    </CustomerContext.Provider>
  );
}
