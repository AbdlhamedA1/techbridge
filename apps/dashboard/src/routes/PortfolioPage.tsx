import { useState } from "react";
import {
  Badge,
  ButtonLink,
  Card,
  CardMeta,
  CardTitle,
  Icon,
  PageHeader,
  TableShell,
  Td,
  Th,
} from "@techbridge/ui";

import { portfolioApi } from "../api";
import { AsyncView, SkeletonCard } from "../components/AsyncView";
import { useAsync } from "../hooks/useAsync";
import { formatDate } from "../lib/format";

type Tab = "work" | "certificates" | "evaluations";

export function PortfolioPage() {
  const { state, reload } = useAsync(() => portfolioApi.get(), []);
  const [tab, setTab] = useState<Tab>("work");

  return (
    <div className="tb-stack tb-stack--lg">
      <PageHeader
        eyebrow="Student workspace"
        title="Portfolio"
        description="The work you shipped, the certificates it earned, and what your mentors wrote about it."
      />

      <div className="dash-tabs" role="tablist" aria-label="Portfolio views">
        <TabButton current={tab} value="work" onSelect={setTab} label="Work" />
        <TabButton current={tab} value="certificates" onSelect={setTab} label="Certificates" />
        <TabButton current={tab} value="evaluations" onSelect={setTab} label="Evaluations" />
      </div>

      <AsyncView
        state={state}
        onRetry={reload}
        skeleton={<SkeletonCard lines={5} />}
        isEmpty={(data) =>
          data.items.length === 0 && data.certificates.length === 0 && data.evaluations.length === 0
        }
        emptyTitle="Nothing in your portfolio yet"
        emptyBody="Finish a sprint task and request a review. Approved work and mentor evaluations land here automatically."
        emptyAction={
          <ButtonLink variant="secondary" size="sm" href="/student/dashboard">
            Back to the dashboard
          </ButtonLink>
        }
      >
        {(data) => (
          <>
            {tab === "work" ? (
              data.items.length === 0 ? (
                <Card>
                  <CardTitle>No shipped work yet</CardTitle>
                  <CardMeta>
                    Work appears here once a mentor approves the pull request behind it.
                  </CardMeta>
                </Card>
              ) : (
                <div className="tb-grid tb-grid--2">
                  {data.items.map((item) => (
                    <Card key={item.id}>
                      <div className="tb-row tb-row--between">
                        <CardTitle>{item.title}</CardTitle>
                        <Icon name="github" size={18} />
                      </div>
                      <CardMeta>{item.summary}</CardMeta>
                      <div className="tb-row">
                        {item.tags.map((tag) => (
                          <Badge key={tag} outline>
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <CardMeta>
                        {item.programTitle} · shipped {formatDate(item.shippedAt)}
                      </CardMeta>
                      {item.repoUrl ? (
                        <CardMeta>
                          <span className="tb-mono tb-ltr">
                            {item.repoUrl.replace("https://", "")}
                          </span>
                        </CardMeta>
                      ) : null}
                    </Card>
                  ))}
                </div>
              )
            ) : null}

            {tab === "certificates" ? (
              data.certificates.length === 0 ? (
                <Card>
                  <CardTitle>No certificates yet</CardTitle>
                  <CardMeta>
                    A certificate is issued after the final evaluation, and it links back to the work.
                  </CardMeta>
                </Card>
              ) : (
                <TableShell title="Certificates" footer="Each certificate carries a verification id.">
                  <thead>
                    <tr>
                      <Th>Certificate</Th>
                      <Th>Program</Th>
                      <Th>Status</Th>
                      <Th>Verification</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.certificates.map((certificate) => (
                      <tr key={certificate.id}>
                        <Td strong>{certificate.title}</Td>
                        <Td>{certificate.programTitle}</Td>
                        <Td>
                          <Badge tone={certificate.status === "issued" ? "success" : "warning"} dot>
                            {certificate.status === "issued" ? "Issued" : "Pending final evaluation"}
                          </Badge>
                        </Td>
                        <Td>
                          <span className="tb-mono tb-ltr">{certificate.verificationId}</span>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </TableShell>
              )
            ) : null}

            {tab === "evaluations" ? (
              data.evaluations.length === 0 ? (
                <Card>
                  <CardTitle>No evaluations yet</CardTitle>
                  <CardMeta>
                    Mentors write an evaluation at the end of each sprint you finish.
                  </CardMeta>
                </Card>
              ) : (
                <div className="tb-grid tb-grid--2">
                  {data.evaluations.map((evaluation) => (
                    <Card key={evaluation.id}>
                      <div className="tb-row tb-row--between">
                        <CardTitle>{evaluation.reviewer}</CardTitle>
                        <Badge tone="lilac">{evaluation.reviewerRole}</Badge>
                      </div>
                      <CardMeta>{evaluation.summary}</CardMeta>
                      <div className="dash-scores">
                        {evaluation.criteria.map((criterion) => (
                          <div key={criterion.label}>
                            <div className="tb-row tb-row--between">
                              <span className="dash-list__meta">{criterion.label}</span>
                              <span className="dash-list__meta">
                                {criterion.score}/{criterion.outOf}
                              </span>
                            </div>
                            <div className="dash-progress">
                              <span
                                style={{ width: `${(criterion.score / criterion.outOf) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <CardMeta>Written {formatDate(evaluation.createdAt)}</CardMeta>
                    </Card>
                  ))}
                </div>
              )
            ) : null}
          </>
        )}
      </AsyncView>
    </div>
  );
}

function TabButton({
  current,
  value,
  label,
  onSelect,
}: {
  current: Tab;
  value: Tab;
  label: string;
  onSelect: (value: Tab) => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      className="dash-tab"
      aria-selected={current === value}
      onClick={() => onSelect(value)}
    >
      {label}
    </button>
  );
}
