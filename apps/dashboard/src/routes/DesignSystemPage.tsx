import {
  AppShell,
  Badge,
  Button,
  Card,
  CardMeta,
  CardTitle,
  Icon,
  Input,
  PageHeader,
  SidebarBrand,
  SidebarFooter,
  SidebarItem,
  SidebarNav,
  SidebarSection,
  TableShell,
  Td,
  Th,
} from "@techbridge/ui";

const stats = [
  {
    tone: "lilac" as const,
    label: "Colour",
    value: "4 pastels",
    meta: "cream + ink carry every surface",
    icon: "palette" as const,
  },
  {
    tone: "pink" as const,
    label: "Typography",
    value: "Inter",
    meta: "11 steps, 4 weights, one family",
    icon: "type" as const,
  },
  {
    tone: "blue" as const,
    label: "Spacing",
    value: "4px base",
    meta: "16 steps from 4 to 128",
    icon: "box" as const,
  },
  {
    tone: "yellow" as const,
    label: "Radius",
    value: "6 to 30px",
    meta: "pill controls, 18px cards",
    icon: "layout" as const,
  },
];

const components = [
  { name: "Button", purpose: "Primary, secondary, ghost, on-dark", status: "shipped" },
  { name: "Card", purpose: "Pastel surfaces, 7 tones, 4 paddings", status: "shipped" },
  { name: "Input", purpose: "Label, hint, error, accessible wiring", status: "shipped" },
  { name: "Badge", purpose: "Status pills that never rely on colour alone", status: "shipped" },
  { name: "TableShell", purpose: "Frame, toolbar, scroll, footer", status: "shipped" },
  { name: "AppShell", purpose: "Full-bleed frame with docked sidebar", status: "shipped" },
  { name: "PageHeader", purpose: "Eyebrow, title, description, actions", status: "shipped" },
];

export function DesignSystemPage() {
  return (
    <AppShell
      sidebar={
        <>
          <SidebarBrand mark="TB">TechBridge</SidebarBrand>
          <SidebarNav>
            <SidebarSection label="Design system">
              <SidebarItem icon={<Icon name="grid" />} active>
                Overview
              </SidebarItem>
              <SidebarItem icon={<Icon name="palette" />}>Colour</SidebarItem>
              <SidebarItem icon={<Icon name="type" />}>Typography</SidebarItem>
              <SidebarItem icon={<Icon name="box" />}>Spacing</SidebarItem>
              <SidebarItem icon={<Icon name="layout" />}>Layout</SidebarItem>
            </SidebarSection>
            <SidebarSection label="Reference">
              <SidebarItem icon={<Icon name="code" />}>Components</SidebarItem>
              <SidebarItem icon={<Icon name="table" />}>Patterns</SidebarItem>
              <SidebarItem icon={<Icon name="sliders" />}>Settings</SidebarItem>
            </SidebarSection>
          </SidebarNav>
          <SidebarFooter>
            <SidebarItem icon={<Icon name="logout" />}>Sign out</SidebarItem>
          </SidebarFooter>
        </>
      }
    >
      <PageHeader
        eyebrow="Phase 0"
        title="Design system v0.1"
        description="Tokens and base components every later phase will build on. Everything on this screen comes from packages/ui."
        actions={
          <>
            <Badge tone="lilac" dot>
              Internal preview
            </Badge>
            <Button variant="secondary" size="sm" iconLeft={<Icon name="book" size={14} />}>
              Read tokens
            </Button>
            <Button size="sm" iconLeft={<Icon name="plus" size={14} />}>
              New component
            </Button>
          </>
        }
      />

      <div className="tb-stack tb-stack--lg">
        <div className="tb-grid tb-grid--4">
          {stats.map((stat) => (
            <Card key={stat.label} tone={stat.tone}>
              <div className="tb-row tb-row--between">
                <span className="tb-eyebrow tb-eyebrow--inherit">
                  {stat.label}
                </span>
                <Icon name={stat.icon} size={16} />
              </div>
              <p className="tb-card__value">{stat.value}</p>
              <CardMeta>{stat.meta}</CardMeta>
            </Card>
          ))}
        </div>

        <div className="tb-grid tb-grid--2">
          <Card>
            <CardTitle>Buttons</CardTitle>
            <CardMeta>Near-black primary, pill shape, one per screen.</CardMeta>
            <div className="tb-row tb-mt-2">
              <Button iconLeft={<Icon name="check" size={14} />}>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="secondary" size="sm">
                Small
              </Button>
              <Button variant="secondary" size="sm" disabled>
                Disabled
              </Button>
            </div>
          </Card>

          <Card tone="ink">
            <CardTitle>Full-bleed by default</CardTitle>
            <p className="tb-text-sm tb-dim">
              The sidebar is docked to the inline edge and content runs to the opposite edge. No
              centred container, no empty gutter on wide screens. In Arabic the whole frame mirrors
              without a single override.
            </p>
            <div className="tb-row tb-mt-auto">
              <Badge tone="lilac">logical properties</Badge>
              <Badge tone="pink">RTL ready</Badge>
              <Badge tone="yellow">WCAG 2.2 AA</Badge>
            </div>
          </Card>
        </div>

        <div className="tb-grid tb-grid--2 tb-grid--top">
          <Card>
            <CardTitle>Fields</CardTitle>
            <CardMeta>Labels are bound to ids; errors announce themselves.</CardMeta>
            <div className="tb-stack tb-stack--sm tb-mt-2">
              <Input
                id="ds-email"
                label="Email"
                placeholder="you@example.com"
                hint="Used for sign-in."
              />
              <Input
                id="ds-repo"
                label="GitHub repository"
                defaultValue="techbridge"
                error="This repository is already linked to another team."
                className="tb-ltr"
              />
            </div>
          </Card>

          <Card>
            <CardTitle>Status badges</CardTitle>
            <CardMeta>Colour always travels with a label.</CardMeta>
            <div className="tb-row tb-mt-2">
              <Badge tone="success" dot>
                Approved
              </Badge>
              <Badge tone="warning" dot>
                Pending review
              </Badge>
              <Badge tone="danger" dot>
                Blocked
              </Badge>
              <Badge tone="info" dot>
                In progress
              </Badge>
              <Badge outline>Draft</Badge>
            </div>
            <CardMeta>Spacing scale: 4 - 8 - 12 - 16 - 24 - 32 - 48 - 64 - 96 - 128</CardMeta>
          </Card>
        </div>

        <TableShell
          title="Components in packages/ui"
          actions={
            <Button variant="secondary" size="sm" iconLeft={<Icon name="github" size={14} />}>
              Open repository
            </Button>
          }
          footer="Phase 0 deliverable: 7 base components, 5 token groups, 2 apps wired to them."
        >
          <thead>
            <tr>
              <Th>Component</Th>
              <Th>What it covers</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {components.map((component) => (
              <tr key={component.name}>
                <Td strong className="tb-mono">
                  {component.name}
                </Td>
                <Td>{component.purpose}</Td>
                <Td>
                  <Badge tone="success" dot>
                    {component.status}
                  </Badge>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      </div>
    </AppShell>
  );
}
