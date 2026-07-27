import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useState } from 'react';
import { useAuth } from '../context/useAuth';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';

const { Title, Paragraph } = Typography;

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (values: { email: string; password: string }) => {
    setLoading(true);
    setError('');
    try {
      await login(values.email, values.password);
      navigate('/dashboard');
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string; errors?: { email?: string[] } } } };
      const msg = axiosError.response?.data?.message || axiosError.response?.data?.errors?.email?.[0] || 'Login failed. Please check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-page min-h-screen flex flex-col font-sans">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-10 md:py-14">
        <Card className="app-glass app-glass-hover w-full max-w-md rounded-[28px] border-0" bodyStyle={{ padding: 32 }}>
          <div className="text-center mb-8">
            <Title level={2} className="!mb-2">Welcome Back</Title>
            <Paragraph className="!mb-0 text-slate-600">Sign in to access your stored resumes.</Paragraph>
          </div>

          {error && <Alert className="mb-4" type="error" showIcon message={error} />}

          <Form form={form} layout="vertical" onFinish={handleLogin} requiredMark={false}>
            <Form.Item label="Email Address" name="email" rules={[{ required: true, type: 'email', message: 'Enter a valid email address' }]}>
              <Input
                size="large"
                placeholder="you@example.com"
                className="app-glass"
              />
            </Form.Item>

            <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Enter your password' }]}>
              <Input.Password
                size="large"
                placeholder="••••••••"
                className="app-glass"
              />
            </Form.Item>

            <Button htmlType="submit" type="primary" size="large" block loading={loading} className="mt-2">
              Sign in
            </Button>
          </Form>

          <p className="mt-8 text-center text-sm md:text-[15px] text-slate-600">
            Don't have an account? <Link to="/register" className="font-medium text-[var(--app-accent)] hover:underline">Sign up</Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
