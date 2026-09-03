# react-jui

React component wrapper for jQuery UI widgets.

## Installation

```bash
npm install react-jui jquery jquery-ui
```

## Usage

### Basic Widget

```tsx
import { JuiWidget } from 'react-jui';

function App() {
	return (
		<JuiWidget widgetName="accordion" options={{ active: 0, animate: 200 }}>
			<h3>First header</h3>
			<div>First panel content</div>
			<h3>Second header</h3>
			<div>Second panel content</div>
		</JuiWidget>
	);
}
```

### Specific Widgets

```tsx
import { JuiAccordion, JuiDialog, JuiDatepicker } from 'react-jui';

function App() {
	return (
		<div>
			<JuiAccordion active={0} collapsible={true}>
				<h3>Section 1</h3>
				<div>Content 1</div>
			</JuiAccordion>

			<JuiDialog title="My Dialog" modal={true} autoOpen={false}>
				<p>Dialog content</p>
			</JuiDialog>

			<JuiDatepicker dateFormat="yy-mm-dd" />
		</div>
	);
}
```

## Configuration

All widgets accept a `options` prop that merges with default configurations from JSON files.

### Default Configurations

Default options are stored in JSON files under `plugins/`:

- `accordion_default.json`
- `autocomplete_default.json`
- `button_default.json`
- `datepicker_default.json`
- `dialog_default.json`
- `progressbar_default.json`
- `slider_default.json`
- `spinner_default.json`
- `tabs_default.json`
- `tooltip_default.json`

### Custom Configuration

```tsx
import { JuiAccordion } from 'react-jui';
import customConfig from 'react-jui/plugins/accordion_default.json';

// Override defaults
const options = {
	...customConfig.options,
	collapsible: true,
	animate: 300,
};

function App() {
	return <JuiAccordion options={options}>...</JuiAccordion>;
}
```

## API

### JuiWidget (Generic)

| Prop | Type | Description |
|------|------|-------------|
| widgetName | string | jQuery UI widget name |
| options | object | Widget configuration options |
| disabled | boolean | Disabled state |
| className | string | CSS class name |
| id | string | HTML id |

### Ref Methods

All widget components expose the following methods via ref:

- `instance` - jQuery UI widget instance
- `element` - DOM element
- `destroy()` - Destroy the widget
- `method(name, ...args)` - Call widget method
- `setOption(key, value)` - Set a single option
- `getOption(key)` - Get a single option

## License

MIT
