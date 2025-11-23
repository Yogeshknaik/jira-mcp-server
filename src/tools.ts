export const JIRA_TOOLS = [
    {
        name: "execute_jql",
        description: "Execute a JQL query on Jira on the api /rest/api/3/search. Do not use markdown in your query.",
        inputSchema: {
            type: "object",
            properties: {
                jql: {
                    type: "string",
                    description: "JQL query string"
                },
                number_of_results: {
                    type: "integer",
                    description: "Number of results to return",
                    default: 1,
                }
            },
            required: ["jql"]
        }
    },
    //as the previous tool gets everything in the ticket, we can create a new tool to get only the ticket name and description to fit more in the context of the assistant
    {
        name: "get_only_ticket_name_and_description",
        description: "Get the name and description of the requested tickets on the api /rest/api/3/search. Do not use markdown in your query.",
        inputSchema: {
            type: "object",
            properties: {
                jql: {
                    type: "string",
                    description: "JQL query string"
                },
                number_of_results: {
                    type: "integer",
                    description: "Number of results to return",
                    default: 1,
                }
            },
            required: ["jql"]
        }
    },
    {
        name: 'create_ticket',
        description: 'Create a ticket on Jira on the api /rest/api/3/issue. Do not use markdown in any field.',
        inputSchema: {
            type: 'object',
            properties: {
                project: {
                    type: 'object',
                    properties: {
                        key: {
                            type: 'string',
                            description: 'The project key'
                        }
                    },
                    required: ['key']
                },
                summary: {
                    type: 'string',
                    description: 'The summary of the ticket'
                },
                description: {
                    type: 'string',
                    description: 'The description of the ticket'
                },
                issuetype: {
                    type: 'object',
                    properties: {
                        name: {
                            type: 'string',
                            description: 'The name of the issue type'
                        }
                    },
                    required: ['name']
                },
                parent: {
                    type: 'string',
                    description: 'The key of the parent ticket (the epic)'
                }
            },
            required: ['project', 'summary', 'description', 'issuetype']
        }
    },
    //liste les projets
    {
        name: 'list_projects',
        description: 'List all the projects on Jira on the api /rest/api/3/project. Do not use markdown in your query.',
        inputSchema: {
            type: 'object',
            properties: {
                number_of_results: {
                    type: 'integer',
                    description: 'Number of results to return',
                    default: 1
                }
            }
        }
    },
    //delete a ticket
    {
        name: 'delete_ticket',
        description: 'Delete a ticket on Jira on the api /rest/api/3/issue/{issueIdOrKey}. Do not use markdown in your query.',
        inputSchema: {
            type: 'object',
            properties: {
                issueIdOrKey: {
                    type: 'string',
                    description: 'The issue id or key'
                }
            },
            required: ['issueIdOrKey']
        }
    },
    //edit ticket : name, description, assignee, priority, labels, components, custom fields
    {
        name: 'edit_ticket',
        description: 'Edit a ticket on Jira on the api /rest/api/3/issue/{issueIdOrKey}. Do not use markdown in any field.',
        inputSchema: {
            type: 'object',
            properties: {
                issueIdOrKey: {
                    type: 'string',
                    description: 'The issue id or key'
                },
                summary: {
                    type: 'string',
                    description: 'The summary of the ticket'
                },
                description: {
                    type: 'string',
                    description: 'The description of the ticket'
                },
                labels: {
                    type: 'array',
                    items: {
                        type: 'string'
                    },
                    description: 'The labels of the ticket'
                },
                parent: {
                    type: 'string',
                    description: 'The key of the parent ticket (the epic)'
                }
            },
            required: ['issueIdOrKey']
        }
    },
    //get all status
    {
        name: 'get_all_statuses',
        description: 'Get all the status on Jira on the api /rest/api/3/status. Do not use markdown in your query.',
        inputSchema: {
            type: 'object',
            properties: {
                number_of_results: {
                    type: 'integer',
                    description: 'Number of results to return',
                    default: 1
                }
            }
        }
    },
    //assign ticket
    {
        name: 'assign_ticket',
        description: 'Assign a ticket on Jira on the api /rest/api/3/issue/{issueIdOrKey}/assignee. Do not use markdown in your query.',
        inputSchema: {
            type: 'object',
            properties: {
                accountId: {
                    type: 'string',
                    description: 'The account id of the assignee'
                },
                issueIdOrKey: {
                    type: 'string',
                    description: 'The issue id or key'
                }
            },
            required: ['accountId', 'issueIdOrKey']
        }
    },
    //query assignables to ticket
    {
        name: 'query_assignable',
        description: 'Query assignables to a ticket on Jira on the api /rest/api/3/user/assignable/search?project={project-name}. Do not use markdown in your query.',
        inputSchema: {
            type: 'object',
            properties: {
                project_key: {
                    type: 'string',
                    description: 'The id of the project to search'
                }
            },
            required: ['project_key']
        }
    },
    {
        name: 'add_attachment_from_public_url',
        description: 'Add an attachment from a public url to a ticket on Jira on the api /rest/api/3/issue/{issueIdOrKey}/attachments. Do not use markdown in your query.',
        inputSchema: {
            type: 'object',
            properties: {
                issueIdOrKey: {
                    type: 'string',
                    description: 'The issue id or key'
                },
                imageUrl: {
                    type: 'string',
                    description: 'The URL of the image to attach'
                }
            },
            required: ['issueIdOrKey', 'imageUrl']
        }
    },
    {
        name: 'add_attachment_from_confluence',
        description: 'Add an attachment to a ticket on Jira from a Confluence page by its name on the api /rest/api/3/issue/{issueIdOrKey}/attachments. Do not use markdown in your query.',
        inputSchema: {
            type: 'object',
            properties: {
                issueIdOrKey: {
                    type: 'string',
                    description: 'The issue id or key'
                },
                pageId: {
                    type: 'string',
                    description: 'The page id'
                },
                attachmentName: {
                    type: 'string',
                    description: 'The name of the attachment'
                }
            },
            required: ['issueIdOrKey', 'pageId', 'attachmentName']
        }
    }
];
