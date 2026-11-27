import React, { Component } from 'react';
import {
  EuiButton,
  EuiButtonEmpty,
  EuiModal,
  EuiModalBody,
  EuiModalFooter,
  EuiModalHeader,
  EuiModalHeaderTitle,
  EuiOverlayMask,
  EuiFormRow,
  EuiFieldText
} from '@elastic/eui';

import { rulePath, testPath } from '../../../lib/elastalert';
import { formatError, getErrorInfo } from '../../../lib/errors';
import { addToast } from '../../toast/toast';
import { loadRules } from '../list/list';
import { Console } from '../../console';
import { CodeEditor } from '@kbn/code-editor';

export default class Editor extends Component {
  constructor(props) {
    super(props);

    this.state = {
      value: '',
      ruleName: '',
      isModalVisible: false,
      saving: false,
      testing: false,
      testResponse: null,
      testFailed: null
    };
  }

  loadRule() {
    const { httpClient } = this.props;
    httpClient
      .get(rulePath(this.props.rule))
      .then(resp => {
        this.setState({ value: resp, ruleName: this.props.rule });
      })
      .catch(e => {
        addToast('Failed to load', `Rule '${this.props.rule}' could not be loaded. ${formatError(e)}`, 'danger');
      });
  }

  saveRule = () => {
    const { httpClient } = this.props;
    this.setState({ saving: true });
    const ruleID = this.props.editorMode === 'edit' ? this.props.rule : this.state.ruleName;

    httpClient
      .post(rulePath(ruleID), {
        body: JSON.stringify({
          yaml: this.state.value
        })
      })
      .then(() => {
          this.setState({ saving: false });
          addToast(
            'Saved successfully',
            `Rule '${ruleID}' was saved successfully`,
            'success'
          );
          this.closeModal();
          loadRules();
      })
      .catch(e => {
        this.setState({ saving: false });
        addToast(
          'Failed to save',
          `Rule '${ruleID}' could not be saved. ${formatError(e)}`,
          'danger'
        );
      });
  };

  testRule = () => {
    const { httpClient } = this.props;
    this.setState({ testing: true, testFailed: null, testResponse: null });

    httpClient
      .post(testPath, {
        body: JSON.stringify({
          rule: this.state.value,
          options: {
            testType: 'all'
          }
        })
      })
      .then(resp => {
        this.setState({
          testing: false,
          testFailed: false,
          testResponse: resp
        });
      })
      .catch(e => {
        // For a failed test the message is the output of elastalert.test_rule
        const { title, message } = getErrorInfo(e);
        this.setState({
          testing: false,
          testFailed: true,
          testResponse: message || title,
        });
      });
  };

  onChange = value => {
    this.setState({ value: value });
  };

  setRuleName = e => {
    this.setState({ ruleName: e.target.value });
  };

  closeModal = () => {
    this.setState({ value: '', ruleName: '', isModalVisible: false });
  };

  showModal = () => {
    if (this.props.editorMode === 'edit') {
      this.loadRule();
    }
    this.setState({ isModalVisible: true, testResponse: null });
  };

  render() {
    let modal;

    if (this.state.isModalVisible) {
      modal = (
        <EuiOverlayMask>
          <EuiModal onClose={this.closeModal} style={{ width: '900px' }}>
            <EuiModalHeader>
              <EuiModalHeaderTitle>
                {this.props.editorMode === 'edit' ? 'Edit' : 'Create'} rule
              </EuiModalHeaderTitle>
            </EuiModalHeader>
            <EuiModalBody>
              <EuiFormRow label="Rule name">
                <EuiFieldText
                  name="ruleName"
                  value={this.state.ruleName}
                  onChange={this.setRuleName}
                  readOnly={this.props.rule ? true : false}
                  autoFocus={true}
                />
              </EuiFormRow>
              <EuiFormRow fullWidth={true}>
              <CodeEditor
                languageId="yaml"
                width="100%"
                height="400px"
                value={this.state.value}
                onChange={this.onChange}
                options={{
                  fontSize: 14,
                  tabSize: 2
                }}
              />
              </EuiFormRow>
              {this.state.testResponse !== null && (
                <EuiFormRow fullWidth={true}>
                  <Console
                    hasError={this.state.testFailed}
                    consoleOutput={this.state.testResponse}
                  />
                </EuiFormRow>
              )}
            </EuiModalBody>
            <EuiModalFooter>
              <EuiButtonEmpty onClick={this.closeModal}>Cancel</EuiButtonEmpty>
              <EuiButton onClick={this.testRule} isLoading={this.state.testing}>
                {this.state.testing ? 'Testing..' : 'Test'}
              </EuiButton>
              <EuiButton
                fill
                onClick={this.saveRule}
                isLoading={this.state.saving}
              >
                {this.state.saving ? 'Saving..' : 'Save'}
              </EuiButton>
            </EuiModalFooter>
          </EuiModal>
        </EuiOverlayMask>
      );
    }
    return (
      <div>
        <EuiButton
          onClick={this.showModal}
          fill={this.props.editorMode === 'edit' ? false : true}
        >
          {this.props.editorMode === 'edit' ? 'Edit rule' : 'Create rule'}
        </EuiButton>
        {modal}
      </div>
    );
  }
}
