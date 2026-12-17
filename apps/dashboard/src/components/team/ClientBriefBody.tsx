import type { ClientBrief } from "@techbridge/core";

/** The simulated client brief, shared by the backlog tab and the header drawer. */
export function ClientBriefBody({ brief }: { brief: ClientBrief }) {
  return (
    <div className="tb-stack tb-stack--sm">
      <div>
        <p className="tb-eyebrow">Simulated client</p>
        <p className="team-brief__client">{brief.companyName}</p>
        <p className="dash-list__meta">{brief.clientName} · your mentor plays this client in V1.</p>
      </div>
      <p className="team-brief__body">{brief.brief}</p>
      <div>
        <p className="tb-eyebrow">Requirements</p>
        <ol className="team-brief__requirements">
          {brief.requirements.map((requirement) => (
            <li key={requirement.id}>
              <span className="tb-mono tb-ltr">{requirement.id}</span>
              <span>{requirement.body}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
