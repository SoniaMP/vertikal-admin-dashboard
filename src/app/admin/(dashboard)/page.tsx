import {
  fetchMembershipList,
  fetchFilterOptions,
  fetchSeasonMetrics,
} from "@/lib/admin-queries";
import { resolveSelectedSeason } from "@/lib/selected-season";
import { parseFilterParams } from "@/lib/filter-params";
import { fetchLicenseCatalog } from "@/lib/license-catalog";
import { auth } from "@/lib/auth";
import {
  readMembershipColumnArrangement,
  type ColumnSwitch,
} from "@/lib/membership-columns-for-user";
import { getMembershipFee } from "@/lib/settings";
import { fetchSeasonsWithCatalog } from "@/lib/seasons-with-catalog";
import { selectDefaultSeasonId } from "@/helpers/default-enrolment-season";
import { MembershipsToolbar } from "@/components/admin/memberships-toolbar";
import { AdvancedFiltersPanel } from "@/components/admin/advanced-filters-panel";
import { ActiveFilterChips } from "@/components/admin/active-filter-chips";
import { MembershipsTable } from "@/components/admin/memberships-table";
import { MembershipStatusTabs } from "@/components/admin/membership-status-tabs";
import { ExportButton } from "@/components/admin/export-button";
import { ColumnSettingsButton } from "@/components/admin/column-settings-button";
import { formatPendingFinding } from "@/helpers/pending-finding";
import { MEMBERSHIP_STATUS } from "@/types";
import type { SeasonOption } from "@/types/membership-filters";
import { Pagination } from "@/components/admin/pagination";
import { CreateMemberButton } from "@/components/admin/create-member-button";
import { SeasonMetricsCards } from "@/components/admin/season-metrics";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminRegistrationsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const rawYear = typeof params.year === "string" ? params.year : undefined;
  // The selector offers years, not stored rows: a season is a calendar year.
  // A year nobody has registered into yet resolves to no season, and the
  // table simply comes up empty.
  const { years, selectedYear, activeYear, seasonId } =
    await resolveSelectedSeason(rawYear);

  const filters = parseFilterParams(params, seasonId);
  const appliedFilters = applyViewOverrides(filters);

  // Read beside the rows, not after them: the table is a server component,
  // and fetching the arrangement later would flash the default columns on
  // every load.
  const session = await auth();
  const columnArrangement = await readMembershipColumnArrangement(
    session?.user?.id,
  );

  const [
    filterOptions,
    metrics,
    membershipFee,
    enrolmentSeasons,
    { memberships, total, pageSize },
  ] = await Promise.all([
    fetchFilterOptions(),
    fetchSeasonMetrics(filters.seasonId),
    getMembershipFee(),
    fetchSeasonsWithCatalog(),
    fetchMembershipList(appliedFilters),
  ]);

  // The enrolment dialog opens on the season being looked at, so its catalog
  // is the one that season prices rather than today's.
  const defaultSeasonId = selectDefaultSeasonId(
    enrolmentSeasons,
    seasonId,
    activeYear,
  );
  const catalog = defaultSeasonId
    ? await fetchLicenseCatalog(defaultSeasonId)
    : [];

  const totalPages = Math.ceil(total / pageSize);
  const finding = formatPendingFinding(
    metrics.byStatus[MEMBERSHIP_STATUS.PENDING_PAYMENT] ?? 0,
    metrics.oldestPendingAt,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        finding={finding}
        catalog={catalog}
        membershipFee={membershipFee}
        seasons={enrolmentSeasons}
        defaultSeasonId={defaultSeasonId}
        activeYear={activeYear}
        columnSwitches={columnArrangement.switches}
      />
      <SeasonMetricsCards metrics={metrics} />
      <MembershipStatusTabs />
      <MembershipsToolbar
        years={years}
        selectedYear={selectedYear}
        activeYear={activeYear}
      />
      <AdvancedFiltersPanel filterOptions={filterOptions} />
      <ActiveFilterChips filterOptions={filterOptions} />
      <MembershipsTable
        memberships={memberships}
        columns={columnArrangement.visible}
        sortBy={filters.sortBy}
        sortDir={filters.sortDir}
      />
      <Pagination
        currentPage={filters.page}
        totalPages={totalPages}
        total={total}
        pageSize={pageSize}
      />
    </div>
  );
}

// ── Helpers ──

function applyViewOverrides(
  filters: import("@/types/membership-filters").MembershipFilterState,
) {
  if (filters.view === "federados") {
    return { ...filters, federated: "true" };
  }
  if (filters.view === "no_federados") {
    return { ...filters, federated: "false" };
  }
  return filters;
}

type PageHeaderProps = {
  /** What in this season's data needs attention, read before the table. */
  finding: string;
  catalog: Awaited<ReturnType<typeof fetchLicenseCatalog>>;
  /** Shown read-only beside the license price, so the admin reads the total. */
  membershipFee: number;
  seasons: SeasonOption[];
  defaultSeasonId: string;
  activeYear: number;
  /** Every column of the table, as this admin has them arranged. */
  columnSwitches: ColumnSwitch[];
};

function PageHeader({
  finding,
  catalog,
  membershipFee,
  seasons,
  defaultSeasonId,
  activeYear,
  columnSwitches,
}: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Miembros
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{finding}</p>
      </div>
      <div className="flex items-center gap-2">
        <ColumnSettingsButton switches={columnSwitches} />
        <ExportButton />
        <CreateMemberButton
          licenseCatalog={catalog}
          membershipFee={membershipFee}
          seasons={seasons}
          defaultSeasonId={defaultSeasonId}
          activeYear={activeYear}
        />
      </div>
    </div>
  );
}
