import useGetOtherUsers from "../hooks/useGetOtherUsers";
import OtherUser from "./OtherUser";

const OtherUsers = ({ users, search }) => {
  useGetOtherUsers(search);

  return (
    <div className="people-list">
      {users.map((user) => (
        <OtherUser key={user._id} user={user} />
      ))}
      {!users.length && (
        <p className="empty-users">No users found.</p>
      )}
    </div>
  );
};

export default OtherUsers;
