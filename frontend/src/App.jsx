import { BrowserRouter , Routes, Route } from 'react-router-dom';
import PublicLayout from './components/Layouts/PublicLayout';
import PrivateLayout from './components/Layouts/PrivateLayout';
import { UserProvider } from './UserContext';

import Login from './components/Auth/Login.jsx';
import Register from './components/Auth/Register';
import Dashboard from './components/Pages/Dashboard.jsx';
import Projects from './components/Pages/Projects.jsx';
import Tasks from './components/Pages/Tasks.jsx';
import Comments from './components/Pages/Comments.jsx';
import TasksAll from './components/Pages/TasksAll.jsx';
import CommentsAll from './components/Pages/CommentsAll.jsx';
import Home from './components/Pages/Home.jsx';


function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <UserProvider> 
          <Routes>
            <Route element={<PublicLayout/>}>
            
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Home/>} />
            </Route>
            <Route element={<PrivateLayout/>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/projects/:projectId" element={<Projects/>} />
              <Route path="/tasks/:taskId" element={<Tasks/>} />
              <Route path="/tasks" element={<TasksAll/>} />
              <Route path="/tasks/:taskId/comments/:commentId" element={<Comments />} />
              <Route path="/comments" element={<CommentsAll/>} />
            </Route>
          </Routes>
        </UserProvider>
      </BrowserRouter>
      

      
    </div> 
  );
}

export default App;
