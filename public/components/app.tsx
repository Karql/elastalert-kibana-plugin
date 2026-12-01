import React, { useCallback, useEffect, useState } from 'react';
import {
  EuiButton,
  EuiButtonEmpty,
  EuiCallOut,
  EuiEmptyPrompt,
  EuiPageTemplate,
} from '@elastic/eui';
import { listRules } from '../lib/elastalert';
import { getErrorInfo } from '../lib/errors';
import { useServices } from '../services';
import { DeleteRulesModal } from './delete_rules_modal';
import { RuleEditorFlyout } from './rule_editor_flyout';
import { RulesTable } from './rules_table';

const GITHUB_URL = 'https://github.com/Karql/elastalert-kibana-plugin';

/** Rule opened in the editor flyout: a new one or an existing one by id */
type EditorState = { mode: 'create' } | { mode: 'edit'; ruleId: string };

export const App = () => {
  const { http } = useServices();

  const [ruleIds, setRuleIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editor, setEditor] = useState<EditorState>();
  const [idsToDelete, setIdsToDelete] = useState<string[]>();

  const loadRules = useCallback(async () => {
    setLoading(true);
    setSelectedIds([]);

    try {
      const ids = await listRules(http);
      setRuleIds([...ids].sort((a, b) => a.localeCompare(b)));
      setError(undefined);
    } catch (e) {
      setRuleIds([]);
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [http]);

  useEffect(() => {
    loadRules();
  }, [loadRules]);

  const createRule = () => setEditor({ mode: 'create' });

  const renderContent = () => {
    if (error) {
      const { title, message } = getErrorInfo(error);

      return (
        <EuiCallOut
          announceOnMount
          title={`Rules could not be loaded: ${title}`}
          color="danger"
          iconType="error"
        >
          <p style={{ whiteSpace: 'pre-wrap' }}>{message}</p>
          <EuiButton color="danger" iconType="refresh" onClick={loadRules}>
            Try again
          </EuiButton>
        </EuiCallOut>
      );
    }

    if (!loading && ruleIds.length === 0) {
      return (
        <EuiEmptyPrompt
          iconType="bell"
          title={<h2>No rules yet</h2>}
          body={<p>Create your first ElastAlert rule, you can test it before saving.</p>}
          actions={
            <EuiButton fill iconType="plusInCircle" onClick={createRule}>
              Create rule
            </EuiButton>
          }
        />
      );
    }

    return (
      <RulesTable
        ruleIds={ruleIds}
        loading={loading}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onEdit={(ruleId) => setEditor({ mode: 'edit', ruleId })}
        onDelete={setIdsToDelete}
        onReload={loadRules}
      />
    );
  };

  return (
    <EuiPageTemplate offset={0} restrictWidth panelled bottomBorder grow={false}>
      <EuiPageTemplate.Header
        pageTitle="ElastAlert rules"
        description="Create, test and manage the rules of ElastAlert2."
        rightSideItems={[
          <EuiButton fill iconType="plusInCircle" onClick={createRule}>
            Create rule
          </EuiButton>,
          <EuiButtonEmpty iconType="logoGithub" href={GITHUB_URL} target="_blank">
            GitHub
          </EuiButtonEmpty>,
        ]}
      />
      <EuiPageTemplate.Section>{renderContent()}</EuiPageTemplate.Section>

      {editor && (
        <RuleEditorFlyout
          ruleId={editor.mode === 'edit' ? editor.ruleId : undefined}
          existingRuleIds={ruleIds}
          onClose={() => setEditor(undefined)}
          onSaved={loadRules}
        />
      )}

      {idsToDelete && (
        <DeleteRulesModal
          ruleIds={idsToDelete}
          onCancel={() => setIdsToDelete(undefined)}
          onDeleted={() => {
            setIdsToDelete(undefined);
            loadRules();
          }}
        />
      )}
    </EuiPageTemplate>
  );
};
