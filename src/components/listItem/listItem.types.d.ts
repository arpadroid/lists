import List from '../list/list.js';
import ListItem from './listItem.js';
import { ArpaElementConfigType, ArpaElementContentType, ImageConfigType } from '@arpadroid/ui';
import { TagItemConfigType } from '../lists/tagList/tagItem/tagItem.types.js';
import { ListResourceItemNodeType } from '@arpadroid/resources';

export type ListItemConfigType = ArpaElementConfigType & {
    action?: (event: Event, item: ListItem) => void;
    content?: string;
    hasSelection?: boolean;
    hasImageThumbnail?: boolean;
    icon?: string;
    iconRight?: string;
    id?: string;
    image?: string;
    imageAlt?: string;
    imageConfig?: ImageConfigType;
    imageSize?: string | ListItemImageSizesType;
    defaultImageSize?: ListItemImageTypes | 'string';
    imagePosition?: string;
    imageSizes?: ListItemImageSizesType;
    imagePreview?: boolean;
    lazyLoad?: boolean;
    lazyLoadImage?: boolean;
    link?: string;
    list?: List;
    listSelector?: string;
    onImageError?: (event: Event, item: ListItem) => void;
    onImageLoaded?: (event: Event, item: ListItem) => void;
    previewControls?: string[];
    renderMode?: 'minimal' | 'full';
    rhs?: ArpaElementContentType;
    role?: string;
    selectedClass?: string;
    subtitle?: string;
    tags?: TagItemConfigType[];
    template?: HTMLTemplateElement | undefined;
    title?: string;
    titleIcon?: string;
    titleLink?: string;
    titleTag?: string;
    truncateContent?: number | string;
    truncateLines?: number | string;
    truncateButton?: boolean | string;
    wrapperComponent?: string;
    node?: ListResourceItemNodeType;
};

export type ListItemImageTypes =
    | 'adaptive'
    | 'list_compact'
    | 'list'
    | 'small'
    | 'grid'
    | 'grid_compact'
    | 'grid_large'
    | 'thumbnail'
    | 'thumbnail_vertical'
    | 'full_screen';

export type ListItemImageSizeType = {
    width?: string | number | 'auto';
    height?: string | number | 'auto';
    aspectRatio?: string | number | 'auto';
    maxWidth?: string | number | 'auto';
    maxHeight?: string | number | 'auto';
    minWidth?: string | number | 'auto';
    minHeight?: string | number | 'auto';
};

export type ListItemImageSizesType = Record<
    ListItemImageTypes | string,
    ListItemImageSizeType | (() => ListItemImageSizeType)
>;

export type ListItemViewConfigType = {
    id: string;
    label?: string;
    icon?: string;
    template?: string;
    show?: boolean;
    className?: string;
    onSelect?: (event: Event, item: ListItem) => void;
};
