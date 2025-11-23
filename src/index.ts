#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { JIRA_TOOLS } from './tools.js';
import {
    executeJQL,
    createTicket,
    listProjects,
    deleteTicket,
    editTicket,
    getAllStatus,
    assignTicket,
    queryAssignable,
    addAttachment,
    addAttachmentFromConfluence
} from './jira_api.js';

/**
 * Create an MCP server to handle JQL queries.
 */
const server = new Server(
    {
        name: "Jira communication server",
        version: "0.1.0",
    },
    {
        capabilities: {
            tools: {},
        },
    }
);

/**
 * Handler for listing available tools.
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: JIRA_TOOLS
    };
});

/**
 * Handler for the execute_jql tool.
 * Executes a JQL query and returns the full response.
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {

    switch (request.params.name) {
        case "execute_jql": {
            const jql = String(request.params.arguments?.jql);
            const number_of_results = Number(request.params.arguments?.number_of_results ?? 1);

            if (!jql) {
                throw new Error("JQL query is required");
            }


            const response = await executeJQL(jql, number_of_results);

            // Return the entire data from the response
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response, null, 2) // Pretty print JSON
                }]
            };
        }

        case "get_only_ticket_name_and_description": {
            const jql = String(request.params.arguments?.jql);
            const number_of_results = Number(request.params.arguments?.number_of_results ?? 1);

            if (!jql) {
                throw new Error("JQL query is required");
            }

            const response = await executeJQL(jql, number_of_results);

            // Return only the ticket name and description
            const tickets = response.issues.map((issue: any) => {
                return {
                    key: issue.key,
                    summary: issue.fields.summary,
                    description: issue.fields.description
                };
            });

            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(tickets, null, 2) // Pretty print JSON
                }]
            };
        }

        case 'create_ticket': {
            const project: any = request.params.arguments?.project;
            const summary: any = request.params.arguments?.summary;
            const description: any = request.params.arguments?.description;
            const issuetype: any = request.params.arguments?.issuetype;
            const parent: any = request.params.arguments?.parent;

            if (!project || !summary || !description || !issuetype) {
                throw new Error('Project, summary, description and issuetype are required');
            }

            try {
                const response = await createTicket(project.key, summary, description, issuetype.name, parent);

                return {
                    content: [{
                        type: 'text',
                        text: JSON.stringify(response, null, 2)
                    }]
                };
            } catch (error: any) {
                return {
                    content: [{
                        type: 'text',
                        text: JSON.stringify(error.response?.data || error.message, null, 2)
                    }]
                };
            }
        }

        case 'list_projects': {
            const number_of_results = Number(request.params.arguments?.number_of_results ?? 1);

            const response = await listProjects(number_of_results);

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(response, null, 2)
                }]
            };
        }

        case 'delete_ticket': {
            const issueIdOrKey: any = request.params.arguments?.issueIdOrKey;

            if (!issueIdOrKey) {
                throw new Error('Issue id or key is required');
            }

            const response = await deleteTicket(issueIdOrKey);

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(response, null, 2)
                }]
            };
        }

        case 'edit_ticket': {
            const issueIdOrKey: any = request.params.arguments?.issueIdOrKey;
            const summary: any = request.params.arguments?.summary;
            const description: any = request.params.arguments?.description;
            const labels: any = request.params.arguments?.labels;
            const parent: any = request.params.arguments?.parent;

            if (!issueIdOrKey) {
                throw new Error('Issue id or key is required');
            }

            const response = await editTicket(issueIdOrKey, summary, description, labels, parent);

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(response, null, 2)
                }]
            };
        }

        case 'get_all_statuses': {
            const number_of_results = Number(request.params.arguments?.number_of_results ?? 50);

            const response = await getAllStatus(number_of_results);

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(response, null, 2)
                }]
            };
        }

        case 'assign_ticket': {
            const accountId: any = request.params.arguments?.accountId;
            const issueIdOrKey: any = request.params.arguments?.issueIdOrKey;

            if (!accountId || !issueIdOrKey) {
                throw new Error('Account id and issue id or key are required');
            }

            const response = await assignTicket(accountId, issueIdOrKey);

            return {
                content: [{
                    type: 'text',
                    text: "Ticket assigned : " + JSON.stringify(response, null, 2)
                }]
            };
        }

        case 'query_assignable': {
            const project_key: any = request.params.arguments?.project_key;

            if (!project_key) {
                throw new Error('Query is required');
            }

            const response = await queryAssignable(project_key);

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(response, null, 2)
                }]
            };
        }


        case 'add_attachment_from_public_url': {
            const issueIdOrKey: any = request.params.arguments?.issueIdOrKey;
            const imageUrl: any = request.params.arguments?.imageUrl;

            if (!issueIdOrKey || !imageUrl) {
                throw new Error('Issue id or key and image URL are required');
            }

            const response = await addAttachment(issueIdOrKey, imageUrl);

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(response, null, 2)
                }]
            };
        }

        case 'add_attachment_from_confluence': {
            const issueIdOrKey: any = request.params.arguments?.issueIdOrKey;
            const pageId: any = request.params.arguments?.pageId;
            const attachmentName: any = request.params.arguments?.attachmentName;

            if (!issueIdOrKey || !pageId || !attachmentName) {
                throw new Error('Issue id or key, page id and attachment name are required');
            }

            const response = await addAttachmentFromConfluence(issueIdOrKey, pageId, attachmentName);

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(response, null, 2)
                }]
            };
        }
        default:
            throw new Error("Unknown tool");
    }
});

/**
 * Start the server using stdio transport.
 */
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}

main().catch((error) => {
    console.error("Server error:", error);
    process.exit(1);
});
