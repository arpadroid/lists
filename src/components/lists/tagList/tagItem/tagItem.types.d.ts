import { ListItemConfigType } from '../../../listItem/listItem.types.js';
import { OnDeleteCallbackType } from '../tagList.types.js';

export type TagItemConfigType = ListItemConfigType & {
    id?: string;
    text?: string;
    value?: string;
    tooltip?: string;
    label?: string;
    tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
    onDelete?: OnDeleteCallbackType;
};
