import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { AuthProvider } from '@/contexts/AuthContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { RealTimeProvider } from '@/contexts/RealTimeContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <RealTimeProvider>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </RealTimeProvider>
  </AuthProvider>,
)
