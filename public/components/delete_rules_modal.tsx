import React, { useState } from 'react';
import { EuiConfirmModal, EuiText, useGeneratedHtmlId } from '@elastic/eui';
import { deleteRules } from '../lib/elastalert';
import { formatError } from '../lib/errors';
import { useServices } from '../services';

interface DeleteRulesModalProps {
  ruleIds: string[];
  onCancel: () => void;
  /** Called after the delete request finished, also when it failed (some rules may have been deleted) */
  onDeleted: () => void;
}

export const DeleteRulesModal = ({ ruleIds, onCancel, onDeleted }: DeleteRulesModalProps) => {
  const { http, notifications } = useServices();
  const [deleting, setDeleting] = useState(false);
  const titleId = useGeneratedHtmlId({ prefix: 'deleteRulesTitle' });

  const single = ruleIds.length === 1;
  const subject = single ? `rule '${ruleIds[0]}'` : `${ruleIds.length} rules`;

  const confirm = async () => {
    setDeleting(true);

    try {
      await deleteRules(http, ruleIds);
      notifications.toasts.addSuccess(`Deleted ${subject}`);
    } catch (e) {
      notifications.toasts.addDanger({
        title: `Failed to delete ${subject}`,
        text: formatError(e),
      });
    } finally {
      onDeleted();
    }
  };

  return (
    <EuiConfirmModal
      title={`Delete ${subject}?`}
      aria-labelledby={titleId}
      titleProps={{ id: titleId }}
      onCancel={onCancel}
      onConfirm={confirm}
      cancelButtonText="Cancel"
      confirmButtonText="Delete"
      buttonColor="danger"
      defaultFocusedButton="cancel"
      isLoading={deleting}
    >
      <EuiText size="s">
        {single ? (
          <p>
            The rule file will be deleted and ElastAlert2 stops running it. This cannot be undone.
          </p>
        ) : (
          <>
            <p>
              The rule files will be deleted and ElastAlert2 stops running them. This cannot be
              undone.
            </p>
            <ul>
              {ruleIds.map((id) => (
                <li key={id}>{id}</li>
              ))}
            </ul>
          </>
        )}
      </EuiText>
    </EuiConfirmModal>
  );
};
