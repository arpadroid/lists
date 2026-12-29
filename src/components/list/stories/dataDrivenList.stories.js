/**
 * @typedef {import('../list.js').default} List
 * @typedef {import('../list.types.js').ListConfigType} ListConfigType
 * @typedef {import('../../listItem/listItem.js').default} ListItem
 * @typedef {import('@arpadroid/resources').ListResource} ListResource
 * @typedef {import('@storybook/web-components-vite').Meta<ListConfigType>} Meta
 * @typedef {import('@storybook/web-components-vite').StoryObj<ListConfigType>} Story
 */

import { attrString } from '@arpadroid/tools';
import { expect, waitFor, userEvent } from 'storybook/test';
import { formatDate } from '@arpadroid/tools';
import artists from '../../../mockData/artists.json';

const html = String.raw;

/**
 * Initializes the list with the provided payload.
 * @param {HTMLElement} canvasElement
 * @param {any[]} [payload]
 * @returns {Promise<List | null>} The initialized list element.
 */
export async function initializeList(canvasElement, payload = artists) {
    const list = /** @type {List} */ (canvasElement.querySelector('arpa-list'));
    /** @type {ListResource | undefined} */
    const resource = list?.listResource;
    resource?.mapItem((/** @type {Record<string, any>} */ item) => {
        const dob = formatDate(item.dateOfBirth, 'YYYY');
        const dod = formatDate(item.dateOfDeath, 'YYYY');
        return {
            ...item,
            title: `${item.firstName} ${item.lastName}`,
            date: dob && dod ? `${dob} - ${dod}` : dob
        };
    });
    await resource?.setItems(payload);
    return list;
}

/** @type {Meta} */
const DataDrivenListStory = {
    title: 'Lists/DataDriven',
    tags: ['docs'],
    component: 'arpa-list',
    excludeStories: ['initializeList'],
    parameters: {
        layout: 'flexColumn'
    },
    args: {
        id: 'data-driven-list',
        title: 'Data Driven List',
        itemsPerPage: 5,
        hasResource: true,
        hasItemsTransition: true
    },
    render: args => {
        return html`
            <arpa-list ${attrString(args)}>
                <template
                    template-type="list-item"
                    template-mode="append"
                    truncate-lines="2"
                    image="{portraitURL}"
                    title="{firstName} {lastName}"
                    has-selection
                >
                    <arpa-zone name="tags">
                        <tag-item icon="calendar_month">{date}</tag-item>
                        <tag-item icon="palette">{movement}</tag-item>
                    </arpa-zone>
                    <arpa-zone name="content">{legacy}</arpa-zone>
                </template>
            </arpa-list>
        `;
    },
    play: async ({ canvasElement }) => {
        await initializeList(canvasElement);
    }
};

/** @type {Story} */
export const Render = {};

/** @type {Story} */
export const Test300 = {
    args: {
        title: 'List Component - 300 items',
        id: 'test-300',
        itemsPerPage: 300
    },
    play: async ({ canvasElement, step }) => {
        const listNode = await initializeList(canvasElement);
        await listNode?.onRendered({ patient: true });
        await listNode?.promise;
        const resource = /** @type {ListResource | undefined} */ (listNode?.listResource);
        await step('Expect all items to be rendered', async () => {
            await waitFor(
                () => {
                    expect(canvasElement.querySelectorAll('list-item')).toHaveLength(resource?.getTotalItems());
                },
                { timeout: 5000 }
            );
        });
    }
};

/** @type {Story} */
export const Test = {
    args: {
        id: 'data-driven-list-test'
    },
    play: async ({ canvasElement, step, canvas, args }) => {
        /** @type {List | null} */

        const listNode = await initializeList(canvasElement);
        await listNode?.promise;

        await step('Sets page to 1 and renders items', async () => {
            const button = await waitFor(() => canvas.queryByRole('link', { name: '1' }));
            button && (await userEvent?.click(button));
        });

        await step('Renders list items from the resource', async () => {
            await waitFor(() => {
                expect(canvas.getByText('Phidias')).toBeInTheDocument();
                const items = listNode?.listResource?.getItems() || [];
                expect(canvas.getByText(items[1].legacy)).toBeInTheDocument();
                expect(canvas.getByText('Classical Greek')).toBeInTheDocument();
            });
        });

        await step('Changes page and renders new items', async () => {
            const page2Button = canvas.getByRole('link', { name: '2' });
            await userEvent.click(page2Button);
            await waitFor(() => {
                const items = listNode?.listResource?.getItems() || [];
                expect(canvas.getByText(items[args.itemsPerPage || 0].legacy)).toBeInTheDocument();
            });
        });
    }
};

export default DataDrivenListStory;
