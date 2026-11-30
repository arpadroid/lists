/**
 * @typedef {import('@arpadroid/ui').ArpaElementContentNodeType} ArpaElementContentNodeType
 * @typedef {import('./listItem.types').ListItemConfigType} ListItemConfigType
 * @typedef {import('../list/list.js').default} List
 * @typedef {import('@arpadroid/resources').ListResource} ListResource
 * @typedef {import('@arpadroid/resources').ListFilter} ListFilter
 * @typedef {import('@arpadroid/ui').Image} ArpaImage
 * @typedef {import('./listItem.types').ListItemImageSizeType} ListItemImageSizeType
 * @typedef {import('../lists/tagList/tagItem/tagItem.types').TagItemConfigType} TagItemConfigType
 */

import { ArpaElement, applyTemplate, getArpaElementMatch } from '@arpadroid/ui';
import { $attr, mergeObjects } from '@arpadroid/tools';
import { getViewportWidth, getViewportHeight, defineCustomElement } from '@arpadroid/tools';
import { getAttributes } from '@arpadroid/tools/node';

const html = String.raw;
class ListItem extends ArpaElement {
    /** @type {ListItemConfigType} */
    _config = this._config;

    /**
     * Creates a new list item.
     * @param {ListItemConfigType} config
     * @param {Record<string, unknown>} payload
     * @param {Record<string, unknown>} map
     */
    constructor(config = {}, payload, map) {
        super(config);
        this.payload = payload;
        this.map = map;
    }

    $initialize() {
        this.actions = new Set();
    }

    /**
     * Gets the default config for the component.
     * @returns {ListItemConfigType}
     */
    getDefaultConfig() {
        this.bind('_onSelected', '_onDeselected', 'setSelected');
        this.bind('setSelected', '$onImageLoaded', '$onImageError');
        this.bind('onAction', 'getImageAttributes');
        /** @type {ListItemConfigType} */
        const conf = {
            attributeList: ['id'],
            lazyLoad: false,
            blueprint: ListItem.prototype.$renderTemplate.bind(this),
            selectedClass: 'listItem--selected',
            className: 'listItem',
            listSelector: 'arpa-list',
            lazyLoadImage: false,
            hasImageThumbnail: false,
            imageSize: undefined,
            attributes: { role: 'listitem' },
            titleTag: 'span',
            truncateButton: true,
            eventHandlerSelector: '.listItem__main',
            imageSizes: {
                small: { width: 50, height: 50 },
                list_compact: { width: 40, height: 40 },
                list: { width: 110, height: 'auto' },
                grid_compact: { width: 180, height: 180 },
                grid: { width: 320, height: 320 },
                grid_large: { width: 480, height: 480 },
                thumbnail: { height: 80, width: 80 },
                thumbnail_vertical: { height: 'auto', width: 110, aspectRatio: '16 / 9' },
                // Calculate the full screen width and height inside a function to avoid layout thrashing.
                full_screen: () => ({ width: getViewportWidth(), height: getViewportHeight() })
            },
            imageConfig: {
                showPreloader: true
            }
        };
        return mergeObjects(super.getDefaultConfig(), conf);
    }

    _onSelected() {
        this.checkbox && (this.checkbox.checked = true);
        this.classList.add(this.getSelectedClass());
    }

    _onDeselected() {
        this.checkbox && (this.checkbox.checked = false);
        this.classList.remove(this.getSelectedClass());
    }
    // #endregion Setup

    /////////////////////////////
    // #region Get
    /////////////////////////////

    getContent() {
        return this._content || this._config?.content || '';
    }

    getId() {
        return this.payload?.id || this.getProp('id');
    }

    getImage() {
        const image = this.getProp('image');
        if (image === 'undefined') return '';
        return image;
    }

    getImageAlt() {
        return this.getProp('image-alt');
    }

    getLink() {
        return this.getProp('link');
    }

    getLabelText(label = this.getProp('label')) {
        return label || this.getLabelNode()?.textContent?.trim() || this.textContent.trim();
    }

    getSelectedClass() {
        return this.getProp('selected-class');
    }

    getLabelNode() {
        return this.nodes.title || this.getContentNode();
    }

    /**
     * Returns the payload for the list item.
     * Each item has a unique payload. When using the listResource, the payload may be what is returned from the server.
     * Otherwise, it is the config object.
     * @returns {Record<string, unknown>}
     */
    getPayload() {
        /** @type {Record<string, unknown>} */
        return (
            this.payload || {
                ...this._config,
                ...getAttributes(this, { camelCaseKeys: true, convertFalseToBoolean: false })
            }
        );
    }

    /**
     * Returns the wrapper tag for the list item.
     * @returns {string}
     */
    getWrapperComponent() {
        if (this.link) return 'a';
        if (this.hasActions()) return 'button';
        return this.getProp('wrapperComponent') || 'div';
    }

    // #endregion Get

    /////////////////////////////
    // #region Set
    /////////////////////////////

    /**
     * Sets the action for the list item.
     * @param {ListItemConfigType['action']} action
     * @throws {Error} - If the action is not a function.
     */
    setAction(action) {
        if (typeof action !== 'function') {
            throw new Error('Action must be a function');
        }
        this._config.action = action;
    }

    /**
     * Sets the selected state of the list item.
     * @param {Event} [event]
     */
    setSelected(event) {
        const checkbox = /** @type {HTMLInputElement} */ (event?.target);
        const checked = checkbox?.checked ?? this.checkbox?.checked;
        if (checked) {
            this.listResource?.selectItem(this.getPayload());
            this.classList.add(this.getSelectedClass());
        } else {
            this.listResource?.deselectItem(this.getPayload());
            this.classList.remove(this.getSelectedClass());
        }
    }

    /**
     * Sets the image for the list item.
     * @param {string} src - The image source URL.
     */
    setImage(src) {
        this.imageURL = src;
        this.image?.setSource(src);
    }

    // #endregion Set

    /////////////////////////////
    // #region Rendering
    /////////////////////////////

    grabList() {
        if (this.list) return this.list;
        const listSelector = this.getProp('listSelector');
        this.list =
            /** @type {List} */
            (this._config?.list || (listSelector && getArpaElementMatch(this, el => el.matches(listSelector))));

        /** @type {ListResource} */
        this.listResource = this.list?.listResource;
        if (!this.listResource && typeof this.list?.preProcessNode === 'function') {
            this.list?.preProcessNode(this);
        }
        return this.list;
    }

    async _render() {
        this.grabList();
        this.link = this.link || this.getLink();

        return super._render();
    }

    $canRender() {
        if (!this.list && !this.isConnected) {
            this._config.renderOnConnected = true;
            return false;
        }
        this._initializeListTemplate();
        return true;
    }

    templateInitialized = false;

    async _initializeListTemplate() {
        const itemTemplate = this._getItemTemplate();
        const payload = this.getPayload();
        itemTemplate && applyTemplate(this, itemTemplate, payload);
    }

    getTitleTag() {
        return (this.getProp('titleLink') && 'a') || this.getProp('titleTag') || 'span';
    }

    async $preRender() {
        this.imageURL = this.getProp('image');
        const { role } = this._config;
        role && this.setAttribute('role', role);
        return true;
    }

    isSelected() {
        return this.listResource?.isSelected(this.getPayload()) ?? this.getProp('isSelected');
    }

    canRenderRhs() {
        return Boolean(
            this.zonesByName?.has('rhs') ||
            this.hasProp('rhs') ||
            this.hasProp('checkbox') ||
            this.hasProp('hasSelection') ||
            this.listResource?.hasSelection()
        );
    }

    hasSelection() {
        return Boolean(this.listResource?.hasSelection() || this.hasProp('hasSelection'));
    }

    getLinkClass() {
        return this.getProp('link') ? 'listItem__link' : '';
    }

    getTemplateVars() {
        return {
            id: this.getId(),
            wrapperComponent: this.getWrapperComponent(),
            wrapperAttr: this.wrapperAttr()
        };
    }

    /** @returns {Record<string, unknown>} */
    getWrapperAttr() {
        return {
            name: 'main',
            tag: this.getWrapperComponent(),
            href: this.link,
            class: this.getLinkClass(),
            'on-click': this.hasActions() ? '{onAction}' : undefined
        };
    }

    wrapperAttr() {
        return $attr(this.getWrapperAttr());
    }

    hasTags() {
        const { tags = [] } = this._config;
        return tags?.length > 0 || this.zonesByName?.has('tags') || this.hasContent('tags');
    }

    hasTruncation() {
        return Boolean(this.getProp('truncateContent') || this.getProp('truncateLines'));
    }

    $renderBlueprint() {
        const { tags = [] } = this._config;

        return html`
            <arpa-node name="icon" tag="arpa-icon"></arpa-node>
            <arpa-node name="iconRight" tag="arpa-icon"></arpa-node>

            <arpa-node
                tag="arpa-image"
                name="image"
                has-image-thumbnail="{hasImageThumbnail}"
                has-preview="{imagePreview}"
                preview-title="{imagePreviewTitle}"
                preview-controls="{previewControls}"
                image-position="{imagePosition}"
                on-load="{$onImageLoaded}"
                on-error="{$onImageError}"
                src="{getImage()}"
                ${$attr(this.getImageAttributes())}
            ></arpa-node>

            <arpa-node name="titleWrapper" href="{titleLink}" tag="${this.getTitleTag()}">
                <arpa-node name="titleIcon" tag="arpa-icon"></arpa-node>
                <arpa-node name="title"></arpa-node>
            </arpa-node>

            <arpa-node name="subtitle" tag="span"></arpa-node>

            <arpa-node name="contentHeader" can-render="title || subtitle">{titleWrapper}{subtitle}</arpa-node>

            <arpa-node ${this.contentAttr()}> ${this.getProp('content') || ''} </arpa-node>

            <arpa-node name="tags" tag="tag-list" id="item-{id}-tagList" variant="compact" can-render="hasTags()">
                ${tags?.map(
                    ({ icon, label }) => html`<tag-item class="listItem__tag" icon="${icon}">${label}</tag-item>`
                )}
            </arpa-node>

            <arpa-node tag="label" name="checkboxContainer" for="listitem__checkbox-{id}" can-render="hasSelection()">
                <input
                    class="listItem__checkbox arpaCheckbox"
                    type="checkbox"
                    id="listitem__checkbox-{id}"
                    checked="{isSelected()}"
                    on-change="{setSelected}"
                    name="list-item-checkbox-{id}"
                />
            </arpa-node>
        `;
    }

    /**
     * Returns the template for the list item.
     * @returns {string}
     */
    $renderTemplate() {
        return html`
            <arpa-node ${this.wrapperAttr()}>
                {icon}{image}
                <arpa-node name="contentWrapper">
                    <arpa-node name="contentHeader" can-render="title || subtitle">
                        <div class="listItem__contentHeader__top">
                            <arpa-node name="titleWrapper" href="{titleLink}" tag="{getTitleTag()}">
                                {titleIcon} {title}
                            </arpa-node>
                            {checkboxContainer} {nav}
                        </div>
                        <arpa-node name="subtitle" tag="span"></arpa-node>
                    </arpa-node>
                    {content}{tags}
                </arpa-node>
                {iconRight}
            </arpa-node>
            <arpa-node name="rhs" can-render="canRenderRhs()"></arpa-node>
        `;
    }

    _getItemTemplate() {
        return typeof this.list?.getItemTemplate === 'function' && this.list?.getItemTemplate();
    }

    /**
     * Returns whether the list item has content.
     * @param {string} property - The property to check for content.
     * @returns {boolean}
     */
    hasContent(property) {
        if (this.payload?.[property]) return true;
        return super.hasContent(property);
    }

    getContentAttributes() {
        return {
            hasButton: this.hasProp('truncateButton'),
            maxLength: '{truncateContent}',
            maxLines: this.hasAttribute('truncate-content') ? undefined : '{truncateLines}',
            tag: this.hasTruncation() ? 'truncate-text' : 'div',
            name: 'content',
            isContent: true
        };
    }

    contentAttr() {
        return $attr(this.getContentAttributes());
    }

    imageAttr() {
        return $attr(this.getImageAttributes());
    }

    getImageAttributes() {
        const totalItems = typeof this.list?.getItemCount === 'function' ? this.list?.getItemCount() : 0;
        const lazyLoad = this.getLazyLoad();
        const isAuto = lazyLoad === 'auto' && (totalItems || 0) > 100;
        /** @type {Record<string, unknown>} */
        const attr = {
            'lazy-load': lazyLoad || isAuto,
            'has-native-lazy': this.getProp('has-native-lazy') || isAuto,
            alt: this.getImageAlt(),
            src: this.getImage()
        };

        const isAdaptive = this.getProp('imageSize') === 'adaptive';
        const dimensions = this.getImageDimensions(false);

        const width = isAdaptive ? 'adaptive' : dimensions?.width;
        const height = dimensions?.height;
        width && width !== 'auto' && (!height || height === width) && (attr.size = width);
        if (width === 'auto' && dimensions.height) {
            attr.height = dimensions.height;
            attr.width = 'auto';
        } else if (height === 'auto' && dimensions.width) {
            attr.width = dimensions.width;
            attr.height = 'auto';
        }
        return attr;
    }

    getLazyLoad() {
        return typeof this.list?.getLazyLoadImages === 'function'
            ? this.list?.getLazyLoadImages()
            : this.getProp('lazy-load-image');
    }

    /**
     * Returns the image dimensions for the list item.
     * @param {boolean} memoized - Indicates whether to use the memoized dimensions.
     * @returns {ListItemImageSizeType}
     */
    getImageDimensions(memoized = true) {
        (!memoized || !this.imageDimensions) && (this.imageDimensions = this._getImageDimensions(memoized));
        this.list && (this.list.itemImageDimensions = this.imageDimensions);
        return this.imageDimensions;
    }

    getImageSizes() {
        return this._config.imageSizes || { list: { width: 100 } };
    }

    /**
     * Returns the image dimensions for the list item.
     * @param {boolean} memoized - Indicates whether to use the memoized dimensions.
     * @returns {ListItemImageSizeType}
     */
    _getImageDimensions(memoized) {
        if (memoized && this.list?.itemImageDimensions) return this.list.itemImageDimensions;
        const imageSizes = this.getImageSizes();
        const size = this.getProp('imageSize');

        if (Array.isArray(imageSizes) && imageSizes[size]) {
            if (typeof imageSizes[size] === 'function') return imageSizes[size]();
            return imageSizes[size];
        }
        const width = this.getProp('imageWidth') || size;
        const height = this.getProp('imageHeight');
        if (width || height) return { width, height };

        const defaultSize = this.getProp('defaultImageSize');
        let rv = imageSizes[defaultSize];
        if (typeof rv === 'function') rv = rv();

        return rv;
    }

    hasActions() {
        return (
            this.hasAttribute('on-click') ||
            typeof this._config?.action === 'function' ||
            (this.actions && this.actions?.size > 0)
        );
    }

    //#endregion RENDERING

    /////////////////////////////
    // #region LIFECYCLE
    /////////////////////////////

    async $initializeNodes() {
        /** @type {HTMLElement | null} */
        this.button = this.querySelector('button.listItem__main');
        this.mainNode = this.nodes.main;
        this.image = /** @type {ArpaImage | null} */ (this.nodes.image);
        return true;
    }

    /**
     * Initializes event listeners and actions for the list item.
     */
    async _initializeItem() {
        await this.onNodesReady();
        this.checkbox = /** @type {HTMLInputElement} */ (this.querySelector('.listItem__checkbox'));
        if (this.itemInitialized) return;
        if (this.checkbox) {
            this.setSelected();
        }
        this.itemInitialized = true;
    }

    async $onComplete() {
        this._initializeItem();
        this.removeAttribute('link');
        if (this.hasAttribute('title')) {
            this._config.title = this.getAttribute('title') || '';
            this.removeAttribute('title');
        }
        return true;
    }

    /**
     * Performs the action for the list item.
     * @param {Event} event - The event that triggered the action.
     * @returns {void}
     */
    onAction(event) {
        const { action } = this._config;
        if (typeof action === 'function') {
            action(event, this);
        }
        if (this.actions) {
            for (const act of this.actions) {
                act(event);
            }
        }
    }

    async $resolveRender() {
        this.register();
        return true;
    }

    register() {
        this.listResource?.registerItem({ id: this.getId(), ...this.getPayload() }, this);
    }

    // #endregion LIFECYCLE

    /**
     * Called when the image has loaded.
     * @param {Event} event
     */
    $onImageLoaded(event) {
        this._config?.onImageLoaded?.(event, this);
    }

    /**
     * Called when the image has failed to load.
     * @param {Event} event
     */
    $onImageError(event) {
        this._config?.onImageError?.(event, this);
    }

    /**
     * Deletes the list item.
     * @returns {Promise<void>}
     */
    async delete() {
        return this.listResource ? this.listResource.removeItem({ id: this.getId() }) : this.remove();
    }
}

defineCustomElement('list-item', ListItem);

export default ListItem;
