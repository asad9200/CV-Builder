import { Link } from 'react-router-dom';
import { Button, Card, Col, ConfigProvider, Progress, Row, Space, Statistic, Steps, Tag, Typography } from 'antd';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Download,
  LayoutTemplate,
  MousePointerClick,
  Sparkles,
  WandSparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Home.css';

const { Title, Paragraph, Text } = Typography;

const heroStats = [
  { value: '3', suffix: 'steps', label: 'guided flow' },
  { value: 'Live', suffix: '', label: 'preview updates' },
  { value: '1', suffix: 'click', label: 'export-ready output' },
];

const featureCards = [
  {
    icon: Bot,
    title: 'AI-guided content',
    text: 'Turn rough experience notes into polished, structured resume sections with less friction.',
  },
  {
    icon: LayoutTemplate,
    title: 'Ant Design rhythm',
    text: 'A balanced card system, clean spacing, and sharp hierarchy make the page feel intentional.',
  },
  {
    icon: Download,
    title: 'Export confidence',
    text: 'Finish with a layout that reads well on screen, in print, and in recruiter review flows.',
  },
];

const processSteps = [
  {
    title: 'Start with your story',
    description: 'Open the builder and share your background, skills, and achievements in a guided flow.',
  },
  {
    title: 'Shape the design',
    description: 'Pick a template, adjust the accent, and keep the layout aligned while the preview stays live.',
  },
  {
    title: 'Refine with confidence',
    description: 'Review the structure, polish the wording, and keep the final page calm and readable.',
  },
  {
    title: 'Export and apply',
    description: 'Download a clean CV that is ready to send, print, and reuse across applications.',
  },
];

const trustPoints = [
  'Clear sections with deliberate spacing',
  'Motion that supports the layout instead of distracting from it',
  'A premium feel built around Ant Design components',
];

export default function Home() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6e7b6f',
          borderRadius: 18,
          fontFamily: '"Inter Tight", "Segoe UI", sans-serif',
        },
      }}
    >
      <div className="home-page app-page min-h-screen flex flex-col font-sans">
        <Navbar />

        <main className="home-main flex-1">
          <div className="app-shell home-shell">
            <section className="hero-card app-panel">
              <Row gutter={[32, 32]} align="middle">
                <Col xs={24} lg={13}>
                  <div className="hero-copy reveal-up">
                    <Tag icon={<Sparkles className="h-4 w-4" />} color="default" className="home-tag">
                      Ant Design resume studio
                    </Tag>

                    <Title level={1} className="hero-title">
                      Build a resume that feels editorial, calm, and ready to impress.
                    </Title>

                    <Paragraph className="hero-description">
                      A polished design system for creating CVs with live feedback, precise structure,
                      and a smooth export path. It is designed to feel premium from the first scroll.
                    </Paragraph>

                    <Space wrap size="middle" className="hero-actions">
                      <Link to="/builder">
                        <Button type="primary" size="large" icon={<ArrowRight />} iconPosition="end">
                          Start Building
                        </Button>
                      </Link>
                      <Link to="/templates">
                        <Button size="large">Explore Templates</Button>
                      </Link>
                    </Space>

                    <div className="hero-stats-grid">
                      {heroStats.map(({ value, suffix, label }) => (
                        <Card className="stat-card app-surface" bordered={false} key={label}>
                          <Statistic value={value} suffix={suffix} />
                          <Text type="secondary">{label}</Text>
                        </Card>
                      ))}
                    </div>
                  </div>
                </Col>

                <Col xs={24} lg={11}>
                  <div className="hero-visual reveal-up delay-1">
                    <div className="orb orb-one" />
                    <div className="orb orb-two" />
                    <div className="visual-grid" />

                    <Card className="floating-card floating-card-top app-surface" bordered={false}>
                      <div className="panel-chip">AI assistant</div>
                      <Title level={4}>Conversation-led resume creation</Title>
                      <Text type="secondary">
                        Ask, refine, and structure your content inside a calmer workflow.
                      </Text>
                    </Card>

                    <Card className="floating-card floating-card-middle app-surface" bordered={false}>
                      <div className="panel-row">
                        <span className="panel-dot" />
                        <span>Template selection</span>
                      </div>
                      <div className="panel-row">
                        <span className="panel-dot accent" />
                        <span>Accent and typography</span>
                      </div>
                      <div className="panel-row">
                        <span className="panel-dot warm" />
                        <span>Export-ready layout</span>
                      </div>
                    </Card>

                    <Card className="floating-card floating-card-bottom app-surface" bordered={false}>
                      <div className="bottom-stat">
                        <Progress type="circle" percent={92} size={76} strokeColor="#6e7b6f" />
                      </div>
                      <div>
                        <Title level={5}>Confidence boost</Title>
                        <Text type="secondary">
                          Structured output, readable sections, and a cleaner final document.
                        </Text>
                      </div>
                    </Card>
                  </div>
                </Col>
              </Row>
            </section>

            <section className="section-block reveal-up delay-1">
              <div className="section-heading">
                <Tag color="default">Why it works</Tag>
                <Title level={2}>Built around structure, motion, and clarity</Title>
                <Paragraph>
                  Every surface uses deliberate spacing, layered cards, and soft motion so the page feels
                  premium instead of crowded.
                </Paragraph>
              </div>

              <Row gutter={[20, 20]} className="feature-grid">
                {featureCards.map(({ icon: Icon, title, text }) => (
                  <Col xs={24} md={12} xl={8} key={title}>
                    <Card hoverable className="feature-card app-surface" bordered={false}>
                      <div className="feature-icon">
                        <Icon className="h-5 w-5" />
                      </div>
                      <Title level={4}>{title}</Title>
                      <Paragraph>{text}</Paragraph>
                    </Card>
                  </Col>
                ))}
              </Row>
            </section>

            <section className="section-block split-block reveal-up delay-2">
              <Row gutter={[24, 24]}>
                <Col xs={24} lg={12}>
                  <Card className="roadmap-card app-panel" bordered={false}>
                    <div className="section-heading compact">
                      <Tag color="default">Process route</Tag>
                      <Title level={2}>A clear ladder from idea to export</Title>
                      <Paragraph>
                        The journey is broken into readable steps so the experience stays guided and easy to follow.
                      </Paragraph>
                    </div>

                    <Steps
                      direction="vertical"
                      current={3}
                      items={processSteps.map(({ title, description }) => ({
                        title,
                        description,
                      }))}
                    />
                  </Card>
                </Col>

                <Col xs={24} lg={12}>
                  <Card className="proof-card app-panel" bordered={false}>
                    <div className="section-heading compact">
                      <Tag color="default">Design method</Tag>
                      <Title level={2}>Premium feel, without visual noise</Title>
                      <Paragraph>
                        The interface combines layered depth, a clean type scale, and restrained motion for a more
                        composed first impression.
                      </Paragraph>
                    </div>

                    <div className="proof-layout">
                      <Card className="proof-metric app-surface" bordered={false}>
                        <Statistic value={92} suffix="%" title="layout balance" />
                      </Card>
                      <Card className="proof-metric app-surface" bordered={false}>
                        <Statistic value={4} suffix="x" title="polished sections" />
                      </Card>
                      <Card className="proof-metric app-surface" bordered={false}>
                        <Statistic value={1} suffix="click" title="export flow" />
                      </Card>
                    </div>

                    <div className="trust-list">
                      {trustPoints.map((point) => (
                        <div className="trust-item" key={point}>
                          <CheckCircle2 className="h-4 w-4" />
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </Col>
              </Row>
            </section>

            <section className="closing-band app-panel reveal-up delay-2">
              <div>
                <Tag color="default">Ready when you are</Tag>
                <Title level={2}>Create a resume that looks considered before anyone reads the content.</Title>
              </div>

              <div className="closing-actions">
                <Link to="/builder">
                  <Button type="primary" size="large" icon={<ArrowRight />} iconPosition="end">
                    Start now
                  </Button>
                </Link>
                <Link to="/templates">
                  <Button size="large">View templates</Button>
                </Link>
              </div>

              <div className="closing-points">
                <div>
                  <WandSparkles className="h-4 w-4" />
                  Animated surfaces
                </div>
                <div>
                  <MousePointerClick className="h-4 w-4" />
                  Intentional interactions
                </div>
                <div>
                  <Download className="h-4 w-4" />
                  Export-first layout
                </div>
              </div>
            </section>
          </div>
        </main>

        <Footer />
      </div>
    </ConfigProvider>
  );
}
