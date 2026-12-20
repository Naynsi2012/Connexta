import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import api from "../api";
import { setMessages, setMessagesLoading } from "../redux/messageSlice";

const useGetMessages = () => {
  const dispatch = useDispatch();
  const selectedUser = useSelector((state) => state.user.selectedUser);

  useEffect(() => {
    if (!selectedUser?._id) {
      dispatch(setMessages([]));
      dispatch(setMessagesLoading(false));
      return undefined;
    }

    let active = true;
    dispatch(setMessages([]));
    dispatch(setMessagesLoading(true));

    api
      .get(`/api/v1/message/${selectedUser._id}`)
      .then((res) => {
        if (active) {
          dispatch(setMessages(res.data));
        }
      })
      .catch(() => {
        if (active) {
          dispatch(setMessages([]));
        }
      })
      .finally(() => {
        if (active) {
          dispatch(setMessagesLoading(false));
        }
      });

    return () => {
      active = false;
    };
  }, [dispatch, selectedUser?._id]);
};

export default useGetMessages;
