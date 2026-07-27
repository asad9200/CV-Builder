import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useState } from 'react';
import { useAuth } from '../context/useAuth';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';

const { Title, Paragraph } = Typography;

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (values: { name: string; email: string; password: string }) => {
    setLoading(true);
    setError('');
    try {
      await register(values.name, values.email, values.password);
      navigate('/dashboard');
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string; errors?: { email?: string[] } } } };
      const msg = axiosError.response?.data?.message || axiosError.response?.data?.errors?.email?.[0] || 'Registration failed. Please try again.';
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
            <Title level={2} className="!mb-2">Create Account</Title>
            <Paragraph className="!mb-0 text-slate-600">Sign up to build and store unlimited CVs.</Paragraph>
          </div>

          {error && <Alert className="mb-4" type="error" showIcon message={error} />}

          <Form form={form} layout="vertical" onFinish={handleRegister} requiredMark={false}>
            <Form.Item label="Full Name" name="name" rules={[{ required: true, message: 'Enter your full name' }]}>
              <Input
                size="large"
                placeholder="John Doe"
                className="app-glass"
              />
            </Form.Item>

            <Form.Item label="Email Address" name="email" rules={[{ required: true, type: 'email', message: 'Enter a valid email address' }]}>
              <Input
                size="large"
                placeholder="you@example.com"
                className="app-glass"
              />
            </Form.Item>

            <Form.Item label="Secure Password" name="password" rules={[{ required: true, message: 'Create a password' }]}>
              <Input.Password
                size="large"
                placeholder="••••••••"
                className="app-glass"
              />
            </Form.Item>

            <Button htmlType="submit" type="primary" size="large" block loading={loading} className="mt-2">
              Sign up for free
            </Button>
          </Form>

          <p className="mt-8 text-center text-sm md:text-[15px] text-slate-600">
            Already have an account? <Link to="/login" className="font-medium text-[var(--app-accent)] hover:underline">Sign in</Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
