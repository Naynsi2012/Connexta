import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";
import App from "./App";
import { SocketProvider } from "./context/SocketContext";
import store from "./redux/store";
import "./index.css";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <SocketProvider>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: "10px",
            fontSize: "13px",
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            color: "#111827",
            boxShadow: "0 10px 30px rgba(17, 24, 39, 0.12)",
          },
        }}
      />
    </SocketProvider>
  </Provider>
);
