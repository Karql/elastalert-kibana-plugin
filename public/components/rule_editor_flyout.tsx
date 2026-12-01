import React, { useEffect, useState } from 'react';
import {
  EuiButton,
  EuiButtonEmpty,
  EuiCallOut,
  EuiCodeBlock,
  EuiDatePicker,
  EuiDatePickerRange,
  EuiFieldNumber,
  EuiFieldText,
  EuiFlexGroup,
  EuiFlexItem,
  EuiFlyout,
  EuiFlyoutBody,
  EuiFlyoutFooter,
  EuiFlyoutHeader,
  EuiFormRow,
  EuiIconTip,
  EuiLoadingSpinner,
  EuiSelect,
  EuiSpacer,
  EuiTitle,
  useGeneratedHtmlId,
} from '@elastic/eui';
import { CodeEditor } from '@kbn/code-editor';
import type { Moment } from 'moment';
import moment from 'moment';
import type { TestOptions, TestType } from '../lib/elastalert';
import { getRule, saveRule, testRule } from '../lib/elastalert';
import { formatError, getErrorInfo } from '../lib/errors';
import { useServices } from '../services';

interface RuleEditorFlyoutProps {
  /** Rule to edit, a new rule is created when not set */
  ruleId?: string;
  /** Ids of the existing rules, a new rule can't use one of them */
  existingRuleIds: string[];
  onClose: () => void;
  onSaved: () => void;
}

interface TestResult {
  success: boolean;
  output: string;
}

const testTypeOptions: Array<{ value: TestType; text: string }> = [
  { value: 'all', text: 'Full test' },
  { value: 'countOnly', text: 'Count matching documents only' },
  { value: 'schemaOnly', text: 'Validate configuration only' },
];

/**
 * How the test time range is passed to elastalert.test_rule:
 * - days:       --days N               (N days until now)
 * - daysBefore: --days N --end DATE    (N days until the date)
 * - custom:     --start DATE --end DATE (--start takes precedence over --days)
 */
type TimeRange = 'days' | 'daysBefore' | 'custom';

const timeRangeOptions: Array<{ value: TimeRange; text: string }> = [
  { value: 'days', text: 'Last days' },
  { value: 'daysBefore', text: 'Days before a date' },
  { value: 'custom', text: 'Custom range' },
];

const timeRangeHelp = (
  <>
    <p>
      <strong>Last days</strong> - the rule is tested over the last N days until now.
    </p>
    <p>
      <strong>Days before a date</strong> - N days until the selected date, e.g. the day before an
      incident.
    </p>
    <p>
      <strong>Custom range</strong> - from the start to the end date.
    </p>
    <p>Dates are in your local time. The date options require ElastAlert2 Server 6.0.0 or newer.</p>
  </>
);

const newRuleTemplate = `name: my-rule
type: frequency
index: logs-*
num_events: 10
timeframe:
  minutes: 5
filter:
- query:
    query_string:
      query: "level:error"
alert:
- debug
`;

export const RuleEditorFlyout = ({
  ruleId,
  existingRuleIds,
  onClose,
  onSaved,
}: RuleEditorFlyoutProps) => {
  const { http, notifications } = useServices();
  const titleId = useGeneratedHtmlId({ prefix: 'ruleEditorTitle' });
  const isEdit = ruleId !== undefined;

  const [name, setName] = useState(ruleId ?? '');
  const [yaml, setYaml] = useState(isEdit ? '' : newRuleTemplate);
  const [loadingRule, setLoadingRule] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testType, setTestType] = useState<TestType>('all');
  const [days, setDays] = useState(1);
  const [timeRange, setTimeRange] = useState<TimeRange>('days');
  const [startDate, setStartDate] = useState<Moment>(() =>
    moment().subtract(1, 'day').startOf('hour')
  );
  const [endDate, setEndDate] = useState<Moment>(() => moment());
  const [testResult, setTestResult] = useState<TestResult>();

  const rangeInvalid = timeRange === 'custom' && !endDate.isAfter(startDate);

  useEffect(() => {
    if (ruleId === undefined) {
      return;
    }

    getRule(http, ruleId)
      .then(setYaml)
      .catch((e) => {
        notifications.toasts.addDanger({
          title: `Failed to load rule '${ruleId}'`,
          text: formatError(e),
        });
        onClose();
      })
      .finally(() => setLoadingRule(false));
    // Load once when the flyout opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ruleId]);

  const nameError = isEdit
    ? undefined
    : name.trim() === ''
    ? 'Enter a rule name'
    : existingRuleIds.includes(name.trim())
    ? 'A rule with this name already exists'
    : undefined;

  const canSave = !loadingRule && !nameError && yaml.trim() !== '';

  const save = async () => {
    const id = ruleId ?? name.trim();
    setSaving(true);

    try {
      await saveRule(http, id, yaml);
      notifications.toasts.addSuccess(`Rule '${id}' saved`);
      onSaved();
      onClose();
    } catch (e) {
      notifications.toasts.addDanger({
        title: `Failed to save rule '${id}'`,
        text: formatError(e),
      });
      setSaving(false);
    }
  };

  const runTest = async () => {
    setTesting(true);
    setTestResult(undefined);

    const options: TestOptions = {
      testType,
      days,
      ...(timeRange === 'custom' ? { start: startDate.toISOString() } : {}),
      ...(timeRange !== 'days' ? { end: endDate.toISOString() } : {}),
    };

    try {
      const output = await testRule(http, yaml, options);
      setTestResult({ success: true, output });
    } catch (e) {
      // For a failed test the details are the output of elastalert.test_rule
      const { title, message } = getErrorInfo(e);
      setTestResult({ success: false, output: message || title });
    } finally {
      setTesting(false);
    }
  };

  return (
    <EuiFlyout ownFocus onClose={onClose} size="l" aria-labelledby={titleId}>
      <EuiFlyoutHeader hasBorder>
        <EuiTitle size="m">
          <h2 id={titleId}>{isEdit ? `Edit rule '${ruleId}'` : 'Create rule'}</h2>
        </EuiTitle>
      </EuiFlyoutHeader>

      <EuiFlyoutBody>
        {!isEdit && (
          <EuiFormRow
            label="Rule name"
            helpText="Name of the rule file in the rules folder (without .yaml)"
            isInvalid={name !== '' && !!nameError}
            error={nameError}
          >
            <EuiFieldText
              value={name}
              onChange={(e) => setName(e.target.value)}
              isInvalid={name !== '' && !!nameError}
              autoFocus
            />
          </EuiFormRow>
        )}

        <EuiFormRow label="Rule configuration (YAML)" fullWidth>
          {loadingRule ? (
            <EuiLoadingSpinner size="l" />
          ) : (
            <CodeEditor
              languageId="yaml"
              width="100%"
              height="45vh"
              value={yaml}
              onChange={setYaml}
              options={{ fontSize: 14, tabSize: 2, minimap: { enabled: false } }}
            />
          )}
        </EuiFormRow>

        <EuiSpacer size="l" />

        <EuiTitle size="xs">
          <h3>Test rule</h3>
        </EuiTitle>
        <EuiSpacer size="s" />
        <EuiFlexGroup gutterSize="m" alignItems="flexEnd" responsive={false} wrap>
          <EuiFlexItem grow={false} style={{ minWidth: 260 }}>
            <EuiFormRow label="Test type">
              <EuiSelect
                options={testTypeOptions}
                value={testType}
                onChange={(e) => setTestType(e.target.value as TestType)}
              />
            </EuiFormRow>
          </EuiFlexItem>
          <EuiFlexItem grow={false} style={{ minWidth: 190 }}>
            <EuiFormRow
              label={
                <span>
                  Time range{' '}
                  <EuiIconTip
                    type="question"
                    content={timeRangeHelp}
                    aria-label="How the time range works"
                  />
                </span>
              }
            >
              <EuiSelect
                options={timeRangeOptions}
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as TimeRange)}
              />
            </EuiFormRow>
          </EuiFlexItem>
          {timeRange !== 'custom' && (
            <EuiFlexItem grow={false} style={{ width: 120 }}>
              <EuiFormRow label="Days">
                <EuiFieldNumber
                  min={1}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                />
              </EuiFormRow>
            </EuiFlexItem>
          )}
          {timeRange === 'daysBefore' && (
            <EuiFlexItem grow={false} style={{ minWidth: 220 }}>
              <EuiFormRow label="Until (local time)">
                <EuiDatePicker
                  selected={endDate}
                  onChange={(date) => date && setEndDate(date)}
                  showTimeSelect
                  aria-label="Test end"
                />
              </EuiFormRow>
            </EuiFlexItem>
          )}
          {timeRange === 'custom' && (
            <EuiFlexItem grow={false} style={{ minWidth: 440 }}>
              <EuiFormRow
                label="From - to (local time)"
                isInvalid={rangeInvalid}
                error={rangeInvalid ? 'The end must be after the start' : undefined}
              >
                <EuiDatePickerRange
                  isInvalid={rangeInvalid}
                  startDateControl={
                    <EuiDatePicker
                      selected={startDate}
                      onChange={(date) => date && setStartDate(date)}
                      startDate={startDate}
                      endDate={endDate}
                      showTimeSelect
                      aria-label="Test start"
                    />
                  }
                  endDateControl={
                    <EuiDatePicker
                      selected={endDate}
                      onChange={(date) => date && setEndDate(date)}
                      startDate={startDate}
                      endDate={endDate}
                      showTimeSelect
                      aria-label="Test end"
                    />
                  }
                />
              </EuiFormRow>
            </EuiFlexItem>
          )}
          <EuiFlexItem grow={false}>
            <EuiFormRow hasEmptyLabelSpace>
              <EuiButton
                iconType="play"
                onClick={runTest}
                isLoading={testing}
                isDisabled={loadingRule || yaml.trim() === '' || rangeInvalid}
              >
                Run test
              </EuiButton>
            </EuiFormRow>
          </EuiFlexItem>
        </EuiFlexGroup>

        {testResult && (
          <>
            <EuiSpacer size="m" />
            <EuiCallOut
              announceOnMount
              size="s"
              title={testResult.success ? 'Test finished' : 'Test failed'}
              color={testResult.success ? 'success' : 'danger'}
              iconType={testResult.success ? 'check' : 'error'}
            >
              <EuiCodeBlock
                fontSize="s"
                paddingSize="s"
                overflowHeight={400}
                isCopyable
                transparentBackground
              >
                {testResult.output}
              </EuiCodeBlock>
            </EuiCallOut>
          </>
        )}
      </EuiFlyoutBody>

      <EuiFlyoutFooter>
        <EuiFlexGroup justifyContent="spaceBetween" responsive={false}>
          <EuiFlexItem grow={false}>
            <EuiButtonEmpty iconType="cross" onClick={onClose} flush="left">
              Cancel
            </EuiButtonEmpty>
          </EuiFlexItem>
          <EuiFlexItem grow={false}>
            <EuiButton fill iconType="save" onClick={save} isLoading={saving} isDisabled={!canSave}>
              Save
            </EuiButton>
          </EuiFlexItem>
        </EuiFlexGroup>
      </EuiFlyoutFooter>
    </EuiFlyout>
  );
};
