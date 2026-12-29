import { ListConfigType } from '../../list/list.types.js';
import TagItem from './tagItem/tagItem.js';

export type TagListConfigType = ListConfigType & {
    onDelete?: OnDeleteCallbackType;
};

export type OnDeleteCallbackType = (item: TagItem, event?: Event) => Promise<boolean> | boolean;
