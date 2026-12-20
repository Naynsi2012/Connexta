import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import api from "../api";
import { setOtherUsers } from "../redux/userSlice";

const useGetOtherUsers = (search = "") => {
  const dispatch = useDispatch();
  const authStatus = useSelector((state) => state.user.authStatus);

  useEffect(() => {
    if (authStatus !== "authenticated") {
      return undefined;
    }

    let active = true;
    const timer = window.setTimeout(() => {
      api
        .get("/api/v1/user/", { params: { search } })
        .then((res) => {
          if (active) dispatch(setOtherUsers(res.data));
        })
        .catch(() => {
          if (active) dispatch(setOtherUsers([]));
        });
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [authStatus, dispatch, search]);
};

export default useGetOtherUsers;
