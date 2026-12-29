/**
 * @typedef {import('@arpadroid/resources').ListResourceItemType} ListResourceItemType
 * @typedef {import('@arpadroid/ui').Pager} Pager
 * @typedef {import('@arpadroid/ui').ArpaElementTemplateType} ArpaElementTemplateType
 * @typedef {import('./list.types.js').ListConfigType} ListConfigType
 * @typedef {import('../listItem/listItem.types.js').ListItemConfigType} ListItemConfigType
 * @typedef {import('../listItem/listItem.types.js').ListItemImageSizeType} ListItemImageSizeType
 */

import { ArpaElement, getArpaElementWithTag, getTemplateAttributes } from '@arpadroid/ui';
import { ListResource, getResource } from '@arpadroid/resources';
import { mergeObjects, appendNodes, defineCustomElement } from '@arpadroid/tools';
import { renderNode, attrString, bind, attr } from '@arpadroid/tools';
import ListItem from '../listItem/listItem.js';

const html = String.raw;

class List extends ArpaElement {
    /** @type {ListConfigType} */
    _config = this._config;
    isSearchInitialized = false;
    /** @type {ListItemImageSizeType} */
    itemImageDimensions;
    // isLoading = false;

    ///////////////////////////
    // #region Initialization
    //////////////////////////

    $preInitialize() {
        bind(this, 'onResourceAddItem', 'onResourceRemoveItem', 'onResourceRemoveItems', '_initializeList');
        bind(this, 'onResourceItemsUpdated', 'onResourceSetItems', 'onResourceAddItems', 'onResourceFetch');
        bind(this, 'onPagerChange');
    }

    $initialize() {
        this._initializeListResource();
        this.isLoading = false;
    }

    /**
     * Returns the parent list component from a given element.
     * @param {HTMLElement} element
     * @returns {List | null}
     */
    static getList(element) {
        return /** @type {List} */ (getArpaElementWithTag(element, 'arpa-list'));
    }

    _initializeListResource() {
        /** @type {ListResource | undefined} */
        this.listResource = this.getResource();
        if (!this.listResource) return;
        this.listResource.on('payload', this._initializeList, this._unsubscribes);

        const url = this.getProp('url');
        if (url) {
            this.listResource.setUrl(url);
            this.removeAttribute('url');
        }
    }

    /**
     * Returns the list resource.
     * @returns {ListResource | undefined}
     */
    getResource() {
        const resource =
            this.listResource ?? this._config.listResource ?? (this.hasResource() && this.instantiateResource());
        if (!(resource instanceof ListResource)) return undefined;
        resource.setComponent(this);
        return resource;
    }

    /**
     * Returns the parameter name for a given parameter.
     * @param {string} param
     * @returns {string}
     */
    getParamName(param) {
        const namespace = this.getProp('paramNamespace') || '';
        return namespace + this.getProp(`${param}Param`);
    }

    instantiateResource(id = this.getProp('id'), userConfig = {}) {
        const resource = getResource(id);
        if (resource) return resource;
        const config = mergeObjects(
            {
                id,
                controls: [],
                pageParam: this.getParamName('page'),
                searchParam: this.getParamName('search'),
                perPageParam: this.getParamName('perPage'),
                sortByParam: this.getParamName('sortBy'),
                sortDirParam: this.getParamName('sortDir'),
                itemsPerPage: this.getProp('itemsPerPage'),
                mapItemId: this._config?.mapItemId,
                itemIdMap: this.getProp('itemIdMap'),
                listComponent: this,
                url: this.getProp('url')
            },
            userConfig
        );
        return new ListResource(config);
    }

    _initializeList() {
        this._initializePager();
    }

    /**
     * Sets the configuration for the component.
     * @param {ListConfigType} [config]
     * @returns {ListConfigType}
     * @throws {Error} If an explicit config has no id.
     */
    setConfig(config) {
        const isInitializing = typeof config === 'undefined';
        const nextConfig = config || {};
        nextConfig.id = nextConfig.id || this.id;
        if (!isInitializing && !nextConfig.id) {
            throw new Error('List component must have an id.');
        }
        super.setConfig(nextConfig);
        return this._config;
    }

    getNodesConfig() {
        return {
            preloader: { tag: 'circular-spinner', canRender: 'has-preloader' }
        };
    }

    /**
     * Returns the default configuration for this component.
     * @returns {ListConfigType}
     */
    getDefaultConfig() {
        /** @type {ListConfigType} */
        const conf = {
            canCollapse: false,
            className: 'arpaList',
            hasItemsTransition: false,
            hasPager: true,
            hasPreloader: true,
            hasResource: false,
            hasNoItems: true,
            imageSize: 'list',
            isCollapsed: false,
            itemComponent: ListItem,
            itemIdMap: 'id',
            items: [],
            itemsPerPage: 50,
            itemTag: 'list-item',
            lazyLoadImages: 'auto',
            mapItemId: undefined,
            maxPagerNodes: 7,
            noItemsContent: html`<i18n-text key="lists.list.txtNoItemsFound"></i18n-text>`,
            noItemsIcon: 'info',
            pageParam: 'page',
            paramNamespace: '',
            perPageParam: 'perPage',
            renderMode: 'full',
            resetScrollOnLoad: true,
            searchParam: 'search',
            showResultsText: true,
            tagName: 'arpa-list',
            templateTypes: ['content', 'list-item'],
            title: '',
            nodesConfig: this.getNodesConfig()
        };
        return mergeObjects(super.getDefaultConfig(), conf);
    }

    // #endregion

    ////////////////
    // #region Has
    ////////////////

    /**
     * Returns true if the list has a pager component.
     * @returns {boolean}
     */
    hasPager() {
        return Boolean(this.hasResource() && this.hasProp('hasPager'));
    }

    /**
     * Returns true if the list has a resource.
     * The list resource manages the list items, pagination and filtering.
     * @returns {boolean}
     */
    hasResource() {
        return Boolean(this.hasProp('url') || this.hasProp('has-resource'));
    }

    // #endregion

    /////////////////
    // #region Get
    /////////////////

    /**
     * Returns the list item template.
     * @returns {ArpaElementTemplateType | null}
     */
    getItemTemplate() {
        return this.templates['list-item'];
    }

    getItemCount() {
        const items = this.getItems();
        const nodes = this.getItemNodes();
        return items?.length || nodes?.length || this.itemsNode?.childNodes?.length || 0;
    }

    /**
     * Returns the render mode.
     * @returns {string}
     */
    getRenderMode() {
        return this.getProp('render-mode');
    }

    /**
     * Returns the content node.
     * @returns {HTMLElement}
     */
    getContentNode() {
        return /** @type {HTMLElement} */ (this.getRenderMode() === 'minimal' ? this : this.nodes.items);
    }

    getLazyLoadImages() {
        return this.getProp('lazy-load-images');
    }

    // #endregion get

    /////////////////
    // #region Set
    ////////////////

    /**
     * Scrolls list to the top.
     */
    async resetScroll() {
        if (!this.hasProp('resetScrollOnLoad')) {
            return;
        }

        this.scrollIntoView({ behavior: 'smooth', block: 'start' });
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    // #endregion set

    //////////////////////////
    // #region Resource API
    /////////////////////////

    /**
     * Sets the list items and deletes existing ones.
     * @param {ListItemConfigType[]} items
     */
    setList(items) {
        this.listResource?.setItems(items);
    }

    /**
     * Sets the list resource.
     * @param {ListResource} listResource
     */
    setListResource(listResource) {
        this.listResource = listResource;
    }

    /**
     * Preprocess a list item node.
     * @param {ListConfigType['preProcessNode']} callback
     */
    setPreProcessNode(callback) {
        if (this.listResource) {
            // @ts-ignore --- IGNORE ---
            callback && this.listResource?.setPreProcessNode(callback);
        } else {
            this._config.preProcessNode = callback;
        }
    }

    /**
     * Preprocess a list item node.
     * @param {ListItem | undefined} node
     * @returns {ListResourceItemType | undefined}
     */
    preProcessNode(node) {
        if (!node) return;
        const itemTemplate = this.getItemTemplate();
        const itemAttributes = itemTemplate && getTemplateAttributes(itemTemplate);
        itemAttributes && attr(node, itemAttributes, false);
        const { preProcessNode } = this._config;
        return (typeof preProcessNode === 'function' && preProcessNode(node)) || undefined;
    }

    /**
     * Adds an item to the list.
     * @param {Record<string, unknown>} item
     * @returns { ListItem | ListResourceItemType | Record<string, any>}
     */
    addItem(item) {
        return this.listResource ? this.listResource.addItem(item) : this.appendChild(this.createItem(item));
    }

    /**
     * Adds an item to the list.
     * @param {ListItem | HTMLElement} item
     * @param {boolean} unshift
     * @param {import('@arpadroid/ui').ArpaElementContentNodeType} [container]
     */
    async addItemNode(item, unshift = false, container = this.nodes.items || this) {
        unshift ? container?.prepend(item) : container?.appendChild(item);
    }

    /**
     * Adds items to the list.
     * @param {ListItemConfigType[]} itemsPayload
     * @returns {ListItem[] | ListItemConfigType[] | void}
     */
    addItems(itemsPayload) {
        if (this.listResource) {
            return this.listResource?.addItems(itemsPayload);
        }
        const items = /** @type {ListItem[]} */ (itemsPayload.map(item => this.createItem(item)));
        if (this.itemsNode) {
            return appendNodes(this.itemsNode, items);
        } else {
            this._config.items = this._config?.items?.concat(itemsPayload);
        }
    }

    /**
     * Adds item nodes to the list.
     * @param {ListItem[]} items
     * @param {boolean} preProcess
     */
    async addItemNodes(items, preProcess = true) {
        preProcess && items.forEach(item => this?.preProcessNode(item));
        const container = this.getContentNode() || this;
        appendNodes(container, items);
    }

    /**
     * Handles the addition of a list item from the list resource.
     * @param {ListItemConfigType[]} items
     * @param {number} batchSize
     * @param {HTMLElement} [wrapper]
     */
    async addItemsBatched(items = [], batchSize = 25, wrapper) {
        if (!items.length) return;
        await this.onRendered();
        await this.waitForNodes();
        const container = wrapper || this.getContentNode() || this;
        const totalItems = items.length;
        let currentIndex = 0;
        const processBatch = async () => {
            const batch = items.slice(currentIndex, currentIndex + batchSize);
            const renderedItems = batch.map(i => /** @type {ListItem} */ (this.createItem(i)));
            // Items must finish rendering while detached: zone content inserted into an already upgraded
            // custom element (e.g. truncate-text) that has not rendered yet is dropped.
            await Promise.allSettled(renderedItems.map(item => item.onRendered()));
            await this.batcher?.append(container, renderedItems, { batchSize, timeout: 0 });
            currentIndex += batchSize;
            currentIndex < totalItems && processBatch();
        };
        processBatch();
    }

    /**
     * Transitions new items into the list.
     * @param {ListItemConfigType[]} items
     * @returns {Promise<void>}
     */
    async transitionNewItems(items) {
        const container = /** @type {HTMLElement | null} */ (this.getContentNode());
        const hasItems = Boolean(container?.querySelector(this.getProp('itemTag')));

        if (!hasItems) {
            return this.addItemsBatched(items);
        }
        this.newItems = items;
        const newWrapper = /** @type {HTMLElement} */ (this.renderNode('items'));
        newWrapper.addEventListener(
            'transitionend',
            () => {
                container?.remove();
                newWrapper.classList?.remove('arpaList--itemsIn');
            },
            { once: true }
        );
        await this.addItemsBatched(items, 25, newWrapper);
        container?.after(newWrapper);
        container?.classList.add('arpaList--itemsOut');
        newWrapper.classList.add('arpaList--itemsIn');
        /** @type {HTMLElement} */
        this.itemsNode = newWrapper;
        this.nodes.items = newWrapper;
    }

    /**
     * Creates a list item via class instantiation.
     * @param {ListItemConfigType} config
     * @param {Record<string,unknown>} payload
     * @param {Record<string,unknown>} mapping
     * @returns {ListItem | HTMLElement}
     * @throws {Error} If the list item component is not defined.
     */
    createItem(config = {}, payload = this.getDefaultItemPayload(config.id || ''), mapping = {}) {
        if (payload.node instanceof HTMLElement) {
            return payload.node;
        }
        const itemComponent = this._config?.itemComponent;
        if (!itemComponent) {
            throw new Error('List item component not defined.');
        }
        const item = new itemComponent(this.getDefaultItemConfig(config), payload, mapping);
        !this.listResource && this.preProcessNode(item);
        return item;
    }

    /**
     * Returns the default configuration for a list item.
     * @param {ListItemConfigType} config
     * @returns {ListItemConfigType}
     */
    getDefaultItemConfig(config = {}) {
        const renderMode = this.getRenderMode();
        renderMode === 'minimal' && (config.renderMode = 'minimal');
        return { ...config, list: this };
    }

    /**
     * Returns the default payload for a list item.
     * @param {string} itemId
     * @returns {Record<string,unknown>}
     */
    getDefaultItemPayload(itemId) {
        return this?.listResource?.getRawItem(itemId) ?? {};
    }

    /**
     * Returns the list items.
     * @returns {ListItemConfigType[]}
     */
    getItems() {
        return (
            this.listResource?.getItems().map((/** @type {ListResourceItemType} */ item) => ({
                ...item,
                id: item.id?.toString()
            })) ??
            this._config.items ??
            []
        );
    }

    /**
     * Returns the list item nodes.
     * @returns {Element[] | null | undefined}
     */
    getItemNodes() {
        const nodes = (this.getContentNode() || this)?.children;
        return Array.from(nodes);
    }

    /**
     * Maps a list item.
     * @param {(item: Record<string, unknown>) => ListItemConfigType} callback
     */
    mapItem(callback) {
        this.listResource?.mapItem(callback);
    }

    /**
     * Removes an item from the list.
     * @param {ListItemConfigType} item
     */
    removeItem(item) {
        this?.listResource?.removeItem(item);
    }

    /**
     * Removes items from the list.
     * @param {boolean} sendUpdate
     */
    removeItems(sendUpdate = true) {
        this.listResource?.removeItems(sendUpdate);
    }

    /**
     * Sets the list items.
     * @param {ListItemConfigType[]} items
     * @param {boolean} sendUpdate
     * @returns {Promise<boolean | void>}
     */
    async setItems(items, sendUpdate = false) {
        await this.promise;
        if (!items?.length) return;
        if (this.listResource) {
            await this.listResource?.setItems(items, sendUpdate);
        } else {
            this.itemsNode && this.itemsNode.replaceChildren();
            this.renderItems(items);
        }
        return true;
    }

    // #endregion Resource API

    ///////////////////////////////
    // #region Resource Handlers
    ///////////////////////////////

    /**
     * Handles the list items through the list resource events.
     */
    subscribeToResource() {
        const unsubscribes = this._unsubscribes;
        this.listResource?.on('add_item', this.onResourceAddItem, unsubscribes);
        this.listResource?.on('add_items', this.onResourceAddItems, unsubscribes);
        this.listResource?.on('remove_items', this.onResourceRemoveItems, unsubscribes);
        this.listResource?.on('remove_item', this.onResourceRemoveItem, unsubscribes);
        this.listResource?.on('items_updated', this.onResourceItemsUpdated, unsubscribes);
        this.listResource?.on('items', this.onResourceSetItems, unsubscribes);
        this.listResource?.on('update_item', payload => payload?.node?.reRender?.(), unsubscribes);
        this.listResource?.on('fetch', this.onResourceFetch, unsubscribes);
    }

    onResourceFetch() {
        this.fetchPromise = new Promise(resolve => (this.resolveFetch = resolve));
    }

    /** @param {ListItemConfigType[]} items */
    onResourceAddItems(items = []) {
        this.addItemsBatched(items);
    }

    /**
     * Handles the setting of list items from the list resource.
     * @param {ListItemConfigType[]} items
     * @param {{ hasItemsTransition?: boolean; useBatcher?: boolean }} options
     */
    async onResourceSetItems(items = [], options = {}) {
        const { hasItemsTransition = Boolean(this.hasProp('has-items-transition')), useBatcher = true } = options;
        this.updatePager();
        if (hasItemsTransition) {
            await this.transitionNewItems(items);
        } else if (useBatcher) {
            this.itemsNode && this.itemsNode.replaceChildren();
            this.addItemsBatched(items);
        } else {
            const renderedItems = items.map(item => item.node || this.createItem(item));
            this.itemsNode?.replaceChildren(...renderedItems);
        }
        this.shouldRenderNoItems().then(showNoItems => {
            if (showNoItems && !this.nodes.noItems?.isConnected) {
                this.editNode('noItems', { locator: { parentNode: this.itemsNode } });
            } else if (!showNoItems && this.nodes.noItems?.isConnected) {
                this.nodes.noItems.remove();
            }
        });

        this.resolveFetch?.(true);
    }

    onResourceItemsUpdated() {
        this.update();
    }

    /**
     * Handles the removal of all list items from the list resource.
     */
    onResourceRemoveItems() {
        this.itemsNode && this.itemsNode.replaceChildren();
    }

    /**
     * Handles the addition of a list item from the list resource.
     * @param {ListItemConfigType} payload
     * @param {boolean} unshift
     */
    onResourceAddItem(payload, unshift = false) {
        const node = this.createItem(payload);
        this.addItemNode(node, unshift);
    }

    /**
     * Handles the removal of a list item from the list resource.
     * @param {ListItemConfigType} payload
     * @param {number} index
     */
    onResourceRemoveItem(payload, index) {
        const item = this.itemsNode?.children[index];
        item?.remove();
    }

    // #endregion

    ///////////////////
    // #region Render
    ///////////////////

    _preRender() {
        super._preRender();
        if (this.hasAttribute('title')) {
            this._config.title = this.getAttribute('title');
            this.removeAttribute('title');
        }
    }

    getTotalPages() {
        return this.listResource?.getTotalPages();
    }

    getCurrentPage() {
        return this.listResource?.getCurrentPage();
    }

    hasActiveFilters() {
        return this.listResource?.hasActiveFilters();
    }

    $renderBlueprint() {
        return html`
            <arpa-node name="header">
                <arpa-node name="headerTop">
                    <arpa-node name="titleWrapper" tag="h2" has-zone="false" can-render="titleIcon || title">
                        <arpa-node name="titleIcon" tag="arpa-icon"></arpa-node>
                        <arpa-node name="title" tag="span"></arpa-node>
                    </arpa-node>
                    {headerControls}
                </arpa-node>
            </arpa-node>

            <arpa-node name="body">
                <arpa-node name="bodyMain">
                    <arpa-node name="heading"></arpa-node>
                    <arpa-node name="items" role="list" is-content></arpa-node>
                    <arpa-node name="noItems" defer="shouldRenderNoItems">
                        <arpa-node name="noItemsIcon" tag="arpa-icon"></arpa-node>
                        <arpa-node name="noItemsContent" tag="span"></arpa-node>
                        <arpa-node
                            tag="button"
                            name="noItemsClearFilters"
                            class="button--link"
                            on-click="{clearFilters}"
                            defer="hasActiveFilters"
                        >
                            <span class="button__content">Clear active filters</span>
                            <arpa-icon>refresh</arpa-icon>
                        </arpa-node>
                    </arpa-node>
                    <!-- <arpa-node name="preloader" tag="circular-spinner" can-render="hasPreloader"> </arpa-node> -->
                </arpa-node>
                <arpa-node name="aside"></arpa-node>
            </arpa-node>

            <arpa-node name="footer" can-render="hasPager()">
                <arpa-node
                    name="pager"
                    tag="arpa-pager"
                    can-render="hasPager()"
                    id="${this.id}-listPager"
                    has-arrow-controls
                    max-nodes="{maxPagerNodes}"
                    total-pages="{getTotalPages()}"
                    current-page="{getCurrentPage()}"
                    url-param="{getParamName('page')}"
                >
                </arpa-node>
            </arpa-node>
        `;
    }

    clearFilters() {
        this.listResource?.clearFilters(true);
        this.listResource?.fetch();
    }

    $renderTemplate() {
        if (this.getRenderMode() === 'minimal') {
            return '{items}';
        }
        return html`{header} {body} {footer}`;
    }

    async shouldRenderNoItems() {
        if (!this.hasProp('hasNoItems')) return false;
        if (this.listResource?.hasNoItems()) {
            return true;
        }
        return this.getItemCount() < 1;
    }

    async $initializeNodes() {
        await super.$initializeNodes();
        this.bodyMainNode = this.nodes.bodyMain;
        const renderMode = this.getRenderMode();
        const isMinimal = renderMode === 'minimal';
        this.itemsNode = /** @type {HTMLElement} */ (isMinimal ? this : this.nodes.items || this);
        this.noItemsNode = this.nodes.noItems;
        this.preloader = this.querySelector('.arpaList__preloader');
        this._handlePreloading();
        this._initializePager();
        return true;
    }

    /**
     * Renders the list items.
     * @param {ListItemConfigType[]} items
     * @param {import('@arpadroid/ui').ArpaElementContentNodeType} [container]
     */
    renderItems(items = this.getItems(), container = this.itemsNode || this) {
        appendNodes(
            container,
            items.filter(item => !item?.node?.isConnected).map(item => this.createItem(item))
        );
    }

    /**
     * Renders a list item.
     * @param {ListItemConfigType} config
     * @returns {string}
     */
    renderItem(config) {
        const component = this.getProp('item-tag');
        return html`<${component} ${attrString(config)}></${component}>`;
    }

    // #endregion Render

    ////////////////////////////
    // #region Pager
    ////////////////////////////

    /**
     * Updates the pager.
     * @param {Pager | null} [node]
     */
    async updatePager(node) {
        await this.onRendered();
        node = /** @type {Pager | null} */ (node || this.nodes.pager || this.querySelector('arpa-pager'));
        if (!node) return;
        const currentPage = this.listResource?.getCurrentPage() || 1;
        const totalPages = this.listResource?.getTotalPages() || 1;
        node?.setPager?.(currentPage, totalPages);
    }

    /**
     * @param {number} page - The page number to navigate to.
     */
    setPage(page) {
        this.listResource?.goToPage(Number(page));
    }

    async _initializePager() {
        this.pagerNode = /** @type {Pager | undefined} */ (this.nodes.pager);
        this.pagerNode?.onChange?.(this.onPagerChange);
    }

    /**
     * Handles the pager change event.
     * @param {import('@arpadroid/ui').PagerCallbackPayloadType} payload
     */
    async onPagerChange(payload) {
        if (payload.page) {
            await this.resetScroll();
            this.listResource?.goToPage(Number(payload.page));
        }
    }

    // #endregion Pager

    /////////////////////////
    // #region Lifecycle
    /////////////////////////

    async $onConnected() {
        const items = this.listResource?._getItems();
        const itemTag = this.getProp('item-tag');
        this.subscribeToResource();
        if (items?.length && !this.getContentNode()?.querySelector(itemTag)) {
            await this.onResourceSetItems(/** @type {ListItemConfigType[]} */ (items));
        }
        return true;
    }

    _handlePreloading() {
        const hasPreloader = this.hasProp('hasPreloader');
        if (!hasPreloader) return;
        this.listResource?.on('fetch', async () => {
            this.isLoading = true;
            this.preloader = this.nodes.preloader || renderNode(this.renderChild('preloader'));
            this.classList.add('arpaList--loading');
            if (this.preloader?.isConnected) return;
            this.preloader && this.bodyMainNode?.appendChild(this.preloader);
        });
        this.listResource?.on('ready', async () => {
            this.nodes.preloader?.isConnected && this.nodes.preloader.remove();
            this.classList.remove('arpaList--loading');
            this.isLoading = false;
        });
    }

    $onDestroy() {
        if (this.listResource?.getComponent?.() === this) {
            super.$onDestroy();
            this.listResource.destroy();
        }
    }

    // #endregion Lifecycle
}

defineCustomElement('arpa-list', List);

export default List;
