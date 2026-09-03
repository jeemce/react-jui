import React, {
	forwardRef,
	useCallback,
	useEffect,
	useImperativeHandle,
	useMemo,
	useRef,
} from 'react';

import {
	ensureJQueryUI,
	initWidget,
	destroyWidget,
	callWidgetMethod,
} from '../plugins/jui.js';

import defaultConfig from '../plugins/dialog_default.json';

/**
 * @typedef {Object} JuiDialogProps
 * @property {string|HTMLElement} [appendTo] - Where to append the dialog
 * @property {boolean} [autoOpen] - Open dialog immediately
 * @property {Array|Object} [buttons] - Buttons configuration
 * @property {boolean} [closeOnEscape] - Close on Escape key
 * @property {string} [closeText] - Text for close button
 * @property {string} [dialogClass] - CSS class for dialog
 * @property {boolean} [disabled] - Disabled state
 * @property {boolean} [draggable] - Allow dragging
 * @property {number|string} [height] - Dialog height
 * @property {Object|string|null} [hide] - Hide animation
 * @property {number|null} [maxHeight] - Maximum height
 * @property {number|null} [maxWidth] - Maximum width
 * @property {number} [minHeight] - Minimum height
 * @property {number} [minWidth] - Minimum width
 * @property {boolean} [modal] - Modal dialog
 * @property {string|Object} [position] - Dialog position
 * @property {boolean} [resizable] - Allow resizing
 * @property {Object|string|null} [show] - Show animation
 * @property {string|null} [title] - Dialog title
 * @property {number} [width] - Dialog width
 * @property {Function} [onBeforeClose] - Callback before close
 * @property {Function} [onClose] - Callback when closed
 * @property {Function} [onCreate] - Callback when created
 * @property {Function} [onDrag] - Callback when dragged
 * @property {Function} [onDragStart] - Callback when drag starts
 * @property {Function} [onDragStop] - Callback when drag stops
 * @property {Function} [onFocus] - Callback when focused
 * @property {Function} [onOpen] - Callback when opened
 * @property {Function} [onResize] - Callback when resized
 * @property {Function} [onResizeStart] - Callback when resize starts
 * @property {Function} [onResizeStop] - Callback when resize stops
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 */

/**
 * JuiDialog - React wrapper for jQuery UI Dialog.
 *
 * @see https://api.jqueryui.com/dialog/
 * @type {React.ForwardRefExoticComponent<JuiDialogProps & React.RefAttributes<{}>>}
 */
const JuiDialog = forwardRef(function JuiDialog(props, ref) {
	const {
		appendTo = 'body',
		autoOpen = false,
		buttons = [],
		closeOnEscape = true,
		closeText = 'Close',
		dialogClass = '',
		disabled = false,
		draggable = true,
		height = 'auto',
		hide = null,
		maxHeight = null,
		maxWidth = null,
		minHeight = 150,
		minWidth = 150,
		modal = false,
		position = 'center',
		resizable = true,
		show = null,
		title = null,
		width = 300,
		onBeforeClose,
		onClose,
		onCreate,
		onDrag,
		onDragStart,
		onDragStop,
		onFocus,
		onOpen,
		onResize,
		onResizeStart,
		onResizeStop,
		className,
		id,
		children,
		...restProps
	} = props;

	const containerRef = useRef(null);
	const instanceRef = useRef(null);

	const onBeforeCloseRef = useRef(onBeforeClose);
	const onCloseRef = useRef(onClose);
	const onCreateRef = useRef(onCreate);
	const onDragRef = useRef(onDrag);
	const onDragStartRef = useRef(onDragStart);
	const onDragStopRef = useRef(onDragStop);
	const onFocusRef = useRef(onFocus);
	const onOpenRef = useRef(onOpen);
	const onResizeRef = useRef(onResize);
	const onResizeStartRef = useRef(onResizeStart);
	const onResizeStopRef = useRef(onResizeStop);

	onBeforeCloseRef.current = onBeforeClose;
	onCloseRef.current = onClose;
	onCreateRef.current = onCreate;
	onDragRef.current = onDrag;
	onDragStartRef.current = onDragStart;
	onDragStopRef.current = onDragStop;
	onFocusRef.current = onFocus;
	onOpenRef.current = onOpen;
	onResizeRef.current = onResize;
	onResizeStartRef.current = onResizeStart;
	onResizeStopRef.current = onResizeStop;

	const options = useMemo(
		() => ({
			appendTo,
			autoOpen,
			buttons,
			closeOnEscape,
			closeText,
			dialogClass,
			disabled,
			draggable,
			height,
			hide,
			maxHeight,
			maxWidth,
			minHeight,
			minWidth,
			modal,
			position,
			resizable,
			show,
			title,
			width,
			beforeClose: (event, ui) => {
				onBeforeCloseRef.current?.(event, ui);
			},
			close: (event, ui) => {
				onCloseRef.current?.(event, ui);
			},
			create: (event, ui) => {
				onCreateRef.current?.(event, ui);
			},
			drag: (event, ui) => {
				onDragRef.current?.(event, ui);
			},
			dragStart: (event, ui) => {
				onDragStartRef.current?.(event, ui);
			},
			dragStop: (event, ui) => {
				onDragStopRef.current?.(event, ui);
			},
			focus: (event, ui) => {
				onFocusRef.current?.(event, ui);
			},
			open: (event, ui) => {
				onOpenRef.current?.(event, ui);
			},
			resize: (event, ui) => {
				onResizeRef.current?.(event, ui);
			},
			resizeStart: (event, ui) => {
				onResizeStartRef.current?.(event, ui);
			},
			resizeStop: (event, ui) => {
				onResizeStopRef.current?.(event, ui);
			},
		}),
		[
			appendTo, autoOpen, buttons, closeOnEscape, closeText, dialogClass,
			disabled, draggable, height, hide, maxHeight, maxWidth, minHeight,
			minWidth, modal, position, resizable, show, title, width,
		],
	);

	const mountWidget = useCallback(() => {
		if (!containerRef.current) return;

		const { valid } = ensureJQueryUI('dialog');
		if (!valid) {
			console.error('[react-jui] jQuery UI Dialog not found.');
			return;
		}

		if (instanceRef.current) {
			unmountWidget();
		}

		const instance = initWidget(containerRef.current, 'dialog', options);
		instanceRef.current = instance;
	}, [options]);

	const unmountWidget = useCallback(() => {
		if (!containerRef.current) return;

		destroyWidget(containerRef.current, 'dialog');
		instanceRef.current = null;
	}, []);

	useImperativeHandle(ref, () => ({
		get instance() {
			return instanceRef.current;
		},
		get element() {
			return containerRef.current;
		},
		destroy: unmountWidget,
		open: () => {
			return callWidgetMethod(containerRef.current, 'dialog', 'open');
		},
		close: () => {
			return callWidgetMethod(containerRef.current, 'dialog', 'close');
		},
		isOpen: () => {
			return callWidgetMethod(containerRef.current, 'dialog', 'isOpen');
		},
		moveToTop: () => {
			return callWidgetMethod(containerRef.current, 'dialog', 'moveToTop');
		},
	}));

	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('dialog');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'dialog', 'option', 'disabled', disabled);
	}, [disabled]);

	return (
		<div
			ref={containerRef}
			className={className}
			id={id}
			title={title}
			{...restProps}
		>
			{children}
		</div>
	);
});

JuiDialog.displayName = 'JuiDialog';

export default JuiDialog;
