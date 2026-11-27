import React, { Component } from 'react';
import {
  EuiFlexGrid,
  EuiFlexItem,
  EuiFlexGroup,
  EuiButtonIcon,
  EuiLoadingSpinner,
  EuiCallOut,
  EuiSpacer,
} from '@elastic/eui';
import { Item } from './item';
import { Editor } from '../editor';
import { Dangerous } from '../../modal';
import { deleteRules, rulesPath } from '../../../lib/elastalert';
import { formatError, getErrorInfo } from '../../../lib/errors';
import { addToast } from '../../toast/toast';

let loadRulesHandler;

export function loadRules() {
  loadRulesHandler();
}

export default class List extends Component {
  constructor(props) {
    super(props);

    this.state = {
      rules: [],
      selectedRules: [],
      error: null,
      loading: false
    };

    loadRulesHandler = this.loadRules;
  }

  selectRule = (rule, active) => {
    if (active) {
      this.setState({
        selectedRules: [...this.state.selectedRules, rule]
      });
    } else {
      const copy = [...this.state.selectedRules];
      const index = copy.indexOf(rule);
      copy.splice(index, 1);
      this.setState({ selectedRules: copy });
    }
  };

  componentDidMount() {
    this.loadRules();
  }

  loadRules = () => {
    this.setState({ rules: [], selectedRules: [], loading: true });
    const { httpClient } = this.props;
    httpClient
      .get(rulesPath)
      .then(resp => {
        this.setState({ rules: resp.rules.sort(), error: null, loading: false });
      })
      .catch(e => {
        this.setState({ error: e, loading: false });
      });
  };

  render() {
    const renderList = () => {
      return this.state.rules.map((rule, index) => {
        return (
          <EuiFlexItem key={index}>
            <Item rule={rule} handler={this.selectRule} />
          </EuiFlexItem>
        );
      });
    };

    const renderError = () => {
      const { title, message } = getErrorInfo(this.state.error);

      return (
        <React.Fragment>
          <EuiSpacer />
          <EuiCallOut
            title={title}
            color="danger"
            iconType="cross"
            style={{ whiteSpace: 'pre-wrap' }}
          >
            {message}
          </EuiCallOut>
        </React.Fragment>
      );
    };

    return (
      <>
          <EuiFlexGroup gutterSize="s" alignItems="flexEnd" style={{ marginBottom: 10 }}>
            <EuiFlexItem grow={true}></EuiFlexItem>
            {!this.state.error && (
              <EuiFlexItem grow={false}>
                <Editor
                  httpClient={this.props.httpClient}
                  editorMode="create"
                />
              </EuiFlexItem>
            )}
            {this.state.selectedRules.length > 0 && (
              <EuiFlexItem grow={false}>
                <Dangerous
                  buttonText={'Delete ' + (this.state.selectedRules.length === 1 ? 'rule' : this.state.selectedRules.length + ' rules')}
                  title="Delete rule"
                  text={'You are about to delete ' + (this.state.selectedRules.length === 1 ? 'a rule' : this.state.selectedRules.length + ' rules')}
                  action={(modal) => deleteRules(this.props.httpClient, this.state.selectedRules)
                    .then(() => {
                      addToast(
                        'Deleted successfully',
                        `${this.state.selectedRules.length} rule${this.state.selectedRules.length > 1 ? 's were' : ' was'} successfully deleted`,
                        'success'
                      );
                    })
                    .catch((e) => {
                      addToast('Deleting failed', `Rule could not be deleted. ${formatError(e)}`, 'danger');
                    })
                    .finally(() => {
                      modal.closeDestroyModal();
                      loadRules();
                    })
                  }
                />
              </EuiFlexItem>
            )}
            {this.state.selectedRules.length === 1 && (
              <EuiFlexItem grow={false}>
                <Editor
                  rule={this.state.selectedRules[0]}
                  httpClient={this.props.httpClient}
                  editorMode="edit"
                />
              </EuiFlexItem>
            )}
            <EuiFlexItem grow={false}>
              {!this.state.loading && <EuiButtonIcon
                size="s"
                color="primary"
                onClick={() => this.loadRules()}
                iconType="refresh"
                aria-label="Refresh"
              />}
              {this.state.loading && <EuiLoadingSpinner size="l" />}
            </EuiFlexItem>
          </EuiFlexGroup>

          <EuiFlexGrid columns={4} gutterSize="s">{renderList()}</EuiFlexGrid>
          {(!this.state.loading && !this.state.error && this.state.rules.length === 0) && (
            <React.Fragment>
              <EuiSpacer />
              <EuiCallOut
                title="No existing rules"
                color="warning"
                iconType="help"
              >
                No rules were found.
              </EuiCallOut>
            </React.Fragment>
          )}
          {!this.state.loading && this.state.error && renderError()}
      </>
    );
  }
}
