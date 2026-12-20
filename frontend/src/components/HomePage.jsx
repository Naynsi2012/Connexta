import { useSelector } from "react-redux";
import Sidebar from "./sidebar";
import MessageContainer from "./MessageContainer";

const HomePage = () => {
  const selectedUser = useSelector((state) => state.user.selectedUser);
  return (
    <main className={`app-shell ${selectedUser ? "chat-selected" : ""}`}>
      <Sidebar />
      <MessageContainer />
    </main>
  );
};

export default HomePage;
