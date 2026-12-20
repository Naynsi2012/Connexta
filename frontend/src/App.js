import Signup from './components/Signup';
import './App.css';
import {createBrowserRouter, RouterProvider} from "react-router-dom"

const router = createBrowserRouter([
  {
    path : "/",
    element: <HomePage/>
  },
  {
    path:"register",
    element: <Signup/>
  },
  {
    path:"/login",
    element: <login/>
  }
])

function App() {
  return (
    <div className="p-4 h-screen flex item-center justify-center">
      <RouterProvider router={router}/>
    </div>
  );
}

export default App;
