import React from 'react';
import type { EuiBasicTableColumn, EuiSearchBarProps } from '@elastic/eui';
import { EuiButton, EuiInMemoryTable, EuiLink } from '@elastic/eui';

interface RuleItem {
  id: string;
}

interface RulesTableProps {
  ruleIds: string[];
  loading: boolean;
  selectedIds: string[];
  onSelectionChange: (ruleIds: string[]) => void;
  onEdit: (ruleId: string) => void;
  onDelete: (ruleIds: string[]) => void;
  onReload: () => void;
}

export const RulesTable = ({
  ruleIds,
  loading,
  selectedIds,
  onSelectionChange,
  onEdit,
  onDelete,
  onReload,
}: RulesTableProps) => {
  const items: RuleItem[] = ruleIds.map((id) => ({ id }));
  const selectedItems = items.filter((item) => selectedIds.includes(item.id));

  const columns: Array<EuiBasicTableColumn<RuleItem>> = [
    {
      field: 'id',
      name: 'Name',
      sortable: true,
      render: (id: string) => (
        // Opens the editor flyout, there is no URL to link to
        // eslint-disable-next-line @elastic/eui/require-href-for-link
        <EuiLink onClick={() => onEdit(id)} data-test-subj="ruleLink">
          {id}
        </EuiLink>
      ),
    },
    {
      name: 'Actions',
      width: '100px',
      actions: [
        {
          name: 'Edit',
          description: 'Edit and test this rule',
          icon: 'pencil',
          type: 'icon',
          onClick: (item) => onEdit(item.id),
        },
        {
          name: 'Delete',
          description: 'Delete this rule',
          icon: 'trash',
          type: 'icon',
          color: 'danger',
          onClick: (item) => onDelete([item.id]),
        },
      ],
    },
  ];

  const search: EuiSearchBarProps = {
    box: { incremental: true, placeholder: 'Search rules' },
    toolsLeft:
      selectedIds.length > 0 ? (
        <EuiButton color="danger" iconType="trash" onClick={() => onDelete(selectedIds)}>
          Delete {selectedIds.length === 1 ? 'rule' : `${selectedIds.length} rules`}
        </EuiButton>
      ) : undefined,
    toolsRight: (
      <EuiButton iconType="refresh" onClick={onReload} isLoading={loading}>
        Reload
      </EuiButton>
    ),
  };

  return (
    <EuiInMemoryTable<RuleItem>
      items={items}
      itemId="id"
      columns={columns}
      loading={loading}
      search={search}
      selection={{
        selected: selectedItems,
        onSelectionChange: (selection) => onSelectionChange(selection.map((item) => item.id)),
      }}
      sorting={{ sort: { field: 'id', direction: 'asc' } }}
      pagination={{ initialPageSize: 20, pageSizeOptions: [20, 50, 100] }}
      tableCaption="ElastAlert rules"
    />
  );
};
