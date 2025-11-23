import axios, { AxiosRequestConfig } from 'axios';
import { JIRA_URL, JIRA_API_MAIL, JIRA_API_KEY } from './config.js';

/**
 * Function to get the authentication headers.
 * @returns {AxiosRequestConfig}
 */
export function getAuthHeaders(): AxiosRequestConfig<any> {
    const authHeader = `Basic ${Buffer.from(`${JIRA_API_MAIL}:${JIRA_API_KEY}`).toString('base64')}`;
    return {
        headers: {
            'Authorization': authHeader,
            'Content-Type': 'application/json',
        }
    };
}

/**
 * Function to execute a JQL query against Jira.
 * @param {string} jql - JQL query string
 * @param maxResults
 * @returns {Promise<any>}
 */
export async function executeJQL(jql: string, maxResults: number): Promise<any> {
    try {
        const params = {
            jql,  // JQL query string
            maxResults,  // Adjust as needed
        };


        const response = await axios.get(`${JIRA_URL}/rest/api/3/search`, {
            headers: getAuthHeaders().headers,
            params
        });

        return response.data;
    } catch (error: any) {
        //return the error in a json
        return {
            error: error.response?.data || error.message
        };
    }
}

/**
 * Function to create a ticket on Jira.
 * @param project
 * @param summary
 * @param description
 * @param issuetype
 * @param parentID
 */
export async function createTicket(project: string, summary: string, description: string, issuetype: string, parentID?: string): Promise<any> {
    try {
        const jiraDescription = {
            "type": "doc",
            "version": 1,
            "content": [
                {
                    "type": "paragraph",
                    "content": [
                        {
                            "type": "text",
                            "text": description
                        }
                    ]
                }
            ]
        }

        //parent is somethng like "parent": {"key": "SCRUM-19"}
        const parent = parentID ? { key: parentID } : undefined;

        const response = await axios.post(`${JIRA_URL}/rest/api/3/issue`, {
            fields: {
                project: {
                    key: project
                },
                summary,
                description: description ? jiraDescription : undefined,
                issuetype: {
                    name: issuetype
                },
                parent
            }
        }, {
            headers: getAuthHeaders().headers,
        });

        return response.data;
    } catch (error: any) {
        return {
            error: error.response?.data || error.message
        };
    }
}

/** Function to list all projects on Jira.
 * @returns {Promise<any>}
 * @param number_of_results
 */
export async function listProjects(number_of_results: number): Promise<any> {
    try {
        const params = {
            maxResults: number_of_results,  // Adjust as needed
        };


        const response = await axios.get(`${JIRA_URL}/rest/api/3/project`, {
            headers: getAuthHeaders().headers,
            params
        });

        return response.data;
    } catch (error: any) {
        //return the error in a json
        return {
            error: error.response?.data || error.message
        };
    }
}

/**
 * Function to delete a ticket on Jira.
 * @param issueIdOrKey
 * @returns {Promise<any>}
 */
export async function deleteTicket(issueIdOrKey: string): Promise<any> {
    try {
        const response = await axios.delete(`${JIRA_URL}/rest/api/3/issue/${issueIdOrKey}`, {
            headers: getAuthHeaders().headers,
        });
        return response.data;
    } catch (error: any) {
        return {
            error: error.response?.data || error.message
        };
    }
}

/**
 * Function to edit a ticket on Jira.
 * @param issueIdOrKey
 * @param summary
 * @param description
 * @param labels
 * @param parent
 * @returns {Promise<any>}
 */
export async function editTicket(issueIdOrKey?: string, summary?: string, description?: string, labels?: string[], parent?: string): Promise<any> {
    try {
        const descriptionToSend = description || 'No description provided';

        const jiraDescription =
            description === null ? undefined :
                {
                    "type": "doc",
                    "version": 1,
                    "content": [
                        {
                            "type": "paragraph",
                            "content": [
                                {
                                    "type": "text",
                                    "text": descriptionToSend
                                }
                            ]
                        }
                    ]
                }

        const parentToSend = parent ? { key: parent } : undefined;

        //we create the fields object with only the present fields
        let fields: any = {
            summary: summary,
            labels: labels,
            parent: parentToSend
        }

        if (description) {
            fields['description'] = jiraDescription;
        }

        const response = await axios.put(`${JIRA_URL}/rest/api/3/issue/${issueIdOrKey}`, {
            fields: fields
        }, {
            headers: getAuthHeaders().headers,
        });

        return response.data;

    } catch (error: any) {
        return {
            error: error.response?.data || error.message
        };
    }
}

/**
 * Function to get all the statuses on Jira.
 * @param number_of_results
 * @returns {Promise<any>}
 */
export async function getAllStatus(number_of_results: number): Promise<any> {
    try {
        const params = {
            maxResults: number_of_results,  // Adjust as needed
        };

        const response = await axios.get(`${JIRA_URL}/rest/api/3/status`, {
            headers: getAuthHeaders().headers,
            params
        });

        return response.data;
    } catch (error: any) {
        //return the error in a json
        return {
            error: error.response?.data || error.message
        };
    }
}

/**
 * Function to assign a ticket to a user.
 * @param accountId
 * @param issueIdOrKey
 * @returns {Promise<any>}
 */
export async function assignTicket(accountId: string, issueIdOrKey: string): Promise<any> {
    try {
        const response = await axios.put(`${JIRA_URL}/rest/api/3/issue/${issueIdOrKey}/assignee`, {
            accountId
        }, {
            headers: getAuthHeaders().headers,
        });

        return response.data;
    } catch (error: any) {
        return {
            error: error.response?.data || error.message
        };
    }
}

/**
 * Function to query assignable users for a project.
 * @param {string} project_key - The project key to query assignable users for.
 * @returns {Promise<any>}
 */
export async function queryAssignable(project_key: string): Promise<any> {
    try {
        const params = {
            project: project_key,  // JQL query string
        };

        const response = await axios.get(`${JIRA_URL}/rest/api/3/user/assignable/search`, {
            headers: getAuthHeaders().headers,
            params
        });

        return response.data;
    } catch (error: any) {
        //return the error in a json
        return {
            error: error.response?.data || error.message
        };
    }
}

/**
 * Function to add an attachment to a Jira issue.
 * @param issueIdOrKey
 * @param imageUrl
 * @returns {Promise<any>}
 */
export async function addAttachment(issueIdOrKey: string, imageUrl: string): Promise<any> {
    try {
        // Télécharger l'image depuis l'URL
        const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
        const formData = new FormData();
        formData.append('file', new Blob([imageResponse.data]), 'image.png');

        // Headers spéciaux pour l'upload de fichiers
        const headers = {
            ...getAuthHeaders().headers,
            'X-Atlassian-Token': 'no-check',
            'Content-Type': 'multipart/form-data'
        };

        const response = await axios.post(
            `${JIRA_URL}/rest/api/3/issue/${issueIdOrKey}/attachments`,
            formData,
            { headers }
        );

        return response.data;
    } catch (error: any) {
        return {
            error: error.response?.data || error.message
        };
    }
}

/**
 * Function to add an attachment to a Jira issue from a Confluence page.
 * @param issueIdOrKey
 * @param pageId
 * @param attachmentName
 * @returns {Promise<any>}
 */
export async function addAttachmentFromConfluence(issueIdOrKey: string, pageId: string, attachmentName: string): Promise<any> {
    try {
        // Récupérer l'attachement depuis Confluence
        const response = await axios.get(`${JIRA_URL}/wiki/rest/api/content/${pageId}/child/attachment`, {
            headers: getAuthHeaders().headers,
        });

        // Trouver l'attachement spécifique
        const attachment = response.data.results.find((attachment: any) => attachment.title === attachmentName);

        if (!attachment) {
            return {
                error: 'Attachment not found'
            };
        }

        // Télécharger l'attachement
        const attachmentResponse = await axios.get(`${JIRA_URL}/wiki${attachment._links.download}`, {
            headers: getAuthHeaders().headers,
            responseType: 'arraybuffer'
        });

        // Créer un FormData et ajouter le fichier
        const formData = new FormData();
        const blob = new Blob([attachmentResponse.data], { type: attachment.mediaType });
        formData.append('file', blob, attachmentName);

        // Headers spéciaux pour l'upload de fichiers
        const headers = {
            ...getAuthHeaders().headers,
            'X-Atlassian-Token': 'no-check',
            'Content-Type': 'multipart/form-data'
        };

        // Uploader l'attachement sur le ticket Jira
        const uploadResponse = await axios.post(
            `${JIRA_URL}/rest/api/3/issue/${issueIdOrKey}/attachments`,
            formData,
            { headers }
        );

        return uploadResponse.data;
    } catch (error: any) {
        return {
            error: error.response?.data || error.message
        };
    }
}
