import { useState } from "react";
import {
  AppShell,
  Avatar,
  Badge,
  Button,
  Card,
  CardMeta,
  CardTitle,
  Dialog,
  Drawer,
  Icon,
  Input,
  Notice,
  PageHeader,
  Progress,
  SidebarBrand,
  SidebarFooter,
  SidebarItem,
  SidebarNav,
  SidebarSection,
  TableShell,
  Tabs,
  Td,
  Textarea,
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
  { name: "Textarea", purpose: "Same field wiring for multi-line input", status: "shipped" },
  { name: "Badge", purpose: "Status pills that never rely on colour alone", status: "shipped" },
  { name: "Avatar", purpose: "Initials, five tones, name in the label", status: "shipped" },
  { name: "Tabs", purpose: "Pill tab bar with arrow-key navigation", status: "shipped" },
  { name: "Notice", purpose: "Info, success, warning, danger strips", status: "shipped" },
  { name: "Progress", purpose: "Labelled progress bar", status: "shipped" },
  { name: "Dialog", purpose: "Modal on the native dialog element", status: "shipped" },
  { name: "Drawer", purpose: "Side panel for detail over a list", status: "shipped" },
  { name: "TableShell", purpose: "Frame, toolbar, scroll, footer", status: "shipped" },
  { name: "AppShell", purpose: "Full-bleed frame with docked sidebar", status: "shipped" },
  { name: "PageHeader", purpose: "Eyebrow, title, description, actions", status: "shipped" },
];

export function DesignSystemPage() {
  const [tab, setTab] = useState<"tokens" | "components">("tokens");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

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
        <Card>
          <CardTitle>Tabs</CardTitle>
          <CardMeta>
            Arrow keys move between tabs and only the selected tab is in the tab order.
          </CardMeta>
          <Tabs
            label="Design system views"
            items={[
              { value: "tokens", label: "Tokens" },
              { value: "components", label: "Patterns" },
            ]}
            value={tab}
            onChange={setTab}
          />
          <p className="tb-text-sm tb-muted">
            {tab === "tokens"
              ? "Colour, type, spacing, radius and elevation live in tokens.css."
              : "Every component on this page reads those tokens and nothing else."}
          </p>
        </Card>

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
            <CardTitle>Messages</CardTitle>
            <CardMeta>Four tones, always with an icon and a live region.</CardMeta>
            <div className="tb-stack tb-stack--sm tb-mt-2">
              <Notice tone="info" icon={<Icon name="sparkles" size={16} />}>
                AI review is advisory. The mentor's decision is authoritative.
              </Notice>
              <Notice tone="success" live="status" icon={<Icon name="check" size={16} />}>
                Standup posted.
              </Notice>
              <Notice tone="warning" icon={<Icon name="flag" size={16} />}>
                Two cards are blocked.
              </Notice>
              <Notice tone="danger" live="alert" icon={<Icon name="alert" size={16} />}>
                Only a merged pull request moves a task to Done.
              </Notice>
            </div>
          </Card>

          <Card>
            <CardTitle>People and progress</CardTitle>
            <CardMeta>Initials avatars and a labelled progress bar.</CardMeta>
            <div className="tb-row tb-mt-2">
              <Avatar name="Nour Hassan" tone="lilac" />
              <Avatar name="Yara Salem" tone="pink" />
              <Avatar name="Omar Khaled" tone="blue" />
              <Avatar name="Salma Farouk" tone="yellow" />
              <Avatar name="Ziad Adel" />
            </div>
            <Progress value={6} max={14} label="Day 6 of 14 of the sprint" />
            <Textarea
              id="ds-note"
              label="Multi-line field"
              rows={2}
              hint="Same label, hint and error wiring as Input."
            />
          </Card>
        </div>

        <Card>
          <CardTitle>Overlays</CardTitle>
          <CardMeta>
            Both are native dialogs: focus is trapped, Escape closes them, and the page behind is
            inert.
          </CardMeta>
          <div className="tb-row tb-mt-2">
            <Button variant="secondary" size="sm" onClick={() => setDialogOpen(true)}>
              Open a dialog
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(true)}>
              Open a drawer
            </Button>
          </div>
          <Dialog
            open={dialogOpen}
            title="A dialog"
            description="Confirmations and short forms live here."
            onClose={() => setDialogOpen(false)}
            footer={
              <Button size="sm" onClick={() => setDialogOpen(false)}>
                Got it
              </Button>
            }
          >
            <Notice tone="info">Anything that needs a decision before the page moves on.</Notice>
          </Dialog>
          <Drawer
            open={drawerOpen}
            eyebrow="Drawer"
            title="Detail over a list"
            onClose={() => setDrawerOpen(false)}
            footer={
              <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(false)}>
                Close
              </Button>
            }
          >
            <p className="tb-text-sm">
              Task detail, the client brief and future record panels use the same panel.
            </p>
          </Drawer>
        </Card>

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
          footer="14 components and 5 token groups in packages/ui, wired into both apps."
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
