import Badge from "@/app/badge";
import { createClient } from "@/lib/supabase/server";
import RemoveMemberForm from "./remove-member-form";
import RoleForm from "./role-form";

type Member = {
  user_id: string;
  role: string;
  profiles: { full_name: string; email: string } | null;
};

type MemberListProps = { projectId: string; isLead: boolean };

export default async function MemberList({ projectId, isLead }: MemberListProps) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const { data: members, error } = await supabase
    .from("project_members")
    .select("user_id, role, profiles(full_name, email)")
    .eq("project_id", projectId)
    .order("added_at")
    .overrideTypes<Member[], { merge: false }>();

  if (error) {
    console.error("Loading the team failed:", error.message);
    return <p role="alert">The team could not be loaded.</p>;
  }

  const leadCount = members.filter((member) => member.role === "lead").length;

  return (
    <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
      {members.map((member) => {
        const name = member.profiles?.full_name || member.profiles?.email || "Unknown";
        const isOnlyLead = member.role === "lead" && leadCount === 1;

        return (
          <li
            key={member.user_id}
            className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="min-w-0">
              <p className="font-medium break-words">
                {name}
                {member.user_id === auth?.claims.sub && " (you)"}
              </p>
              <p className="text-sm break-words text-zinc-600">{member.profiles?.email}</p>
            </div>

            {isLead && !isOnlyLead ? (
              <div className="flex flex-wrap items-start gap-2">
                {/* The key gives the form a fresh start after the role changes */}
                <RoleForm
                  key={member.role}
                  projectId={projectId}
                  userId={member.user_id}
                  name={name}
                  role={member.role}
                />
                <RemoveMemberForm projectId={projectId} userId={member.user_id} />
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-zinc-600">
                {isLead && "The only lead"}
                <Badge value={member.role} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}