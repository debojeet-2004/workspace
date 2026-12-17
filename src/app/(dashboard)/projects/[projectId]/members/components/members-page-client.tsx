"use client";

import * as React from "react";
import { ActivityPlaceholder } from "./activity-placeholder";
import { MembersHeading } from "./members-heading";
import { MembersTable } from "./members-table";
import { MembersTabs } from "./members-tabs";
import { MembersToolbar } from "./members-toolbar";
import type { MemberRole, MemberTab } from "./member-types";
import type { Member } from "../action";

const PAGE_SIZE = 5;

type MembersPageClientProps = {
  orgId: string;
  projectId: string;
  members: Member[];
};

export function MembersPageClient({
  orgId,
  projectId,
  members,
}: MembersPageClientProps) {
  const [activeTab, setActiveTab] = React.useState<MemberTab>("members");
  const [search, setSearch] = React.useState("");
  const [role, setRole] = React.useState<MemberRole | "all">("all");
  const [newestFirst, setNewestFirst] = React.useState(true);
  const [offset, setOffset] = React.useState(0);

  const filteredMembers = React.useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return members
      .filter((member) => {
        const matchesRole = role === "all" || member.role === role;

        const matchesSearch =
          !normalizedSearch ||
          `${member.userName} ${member.userEmail}`
            .toLowerCase()
            .includes(normalizedSearch);

        return matchesRole && matchesSearch;
      })
      .sort((left, right) => {
        const comparison =
          new Date(left.joinedAt).getTime() -
          new Date(right.joinedAt).getTime();

        return newestFirst ? -comparison : comparison;
      });
  }, [members, newestFirst, role, search]);

  const pageCount = Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE));

  const currentOffset = Math.min(offset, (pageCount - 1) * PAGE_SIZE);

  const visibleMembers = filteredMembers.slice(
    currentOffset,
    currentOffset + PAGE_SIZE,
  );

  function updateFilter<T>(setter: React.Dispatch<React.SetStateAction<T>>) {
    return (value: T) => {
      setter(value);
      setOffset(0);
    };
  }

  return (
    <div className="mx-auto flex w-full flex-col gap-5">
      <MembersHeading orgId={orgId} projectId={projectId}/>

      <MembersTabs
        activeTab={activeTab}
        memberCount={members.length}
        onChange={setActiveTab}
      />

      {activeTab === "members" ? (
        <section
          aria-label="Project team members"
          className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm shadow-black/[0.02]"
        >
          <div className="px-5">
            <MembersToolbar
              newestFirst={newestFirst}
              onRoleChange={updateFilter(setRole)}
              onSearchChange={updateFilter(setSearch)}
              onSortToggle={() => setNewestFirst((current) => !current)}
              role={role}
              search={search}
              totalMembers={members.length}
            />
          </div>

          <MembersTable members={visibleMembers} />
          {/* <MembersPagination
            offset={currentOffset}
            onOffsetChange={setOffset}
            pageSize={PAGE_SIZE}
            total={filteredMembers.length}
          /> */}
        </section>
      ) : (
        <ActivityPlaceholder />
      )}
    </div>
  );
}
