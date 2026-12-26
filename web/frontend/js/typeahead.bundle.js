/*!
 * typeahead.js 0.10.5
 * https://github.com/twitter/typeahead.js
 * Copyright 2013-2014 Twitter, Inc. and other contributors; Licensed MIT
 */

(function($) {
    function hasOwn(obj, key) {
        return Object.prototype.hasOwnProperty.call(obj, key);
    }
    function each(collection, cb) {
        var i, len, key;
        if (!collection) {
            return;
        }
        if (Array.isArray(collection) || (typeof collection.length === "number" && typeof collection !== "function" && typeof collection !== "string")) {
            for (i = 0, len = collection.length; i < len; i++) {
                if (cb.call(collection[i], i, collection[i]) === false) {
                    return;
                }
            }
        } else {
            for (key in collection) {
                if (hasOwn(collection, key) && cb.call(collection[key], key, collection[key]) === false) {
                    return;
                }
            }
        }
    }
    var _ = {
            isMsie: function() {
                return /(msie|trident)/i.test(navigator.userAgent) ? navigator.userAgent.match(/(msie |rv:)(\d+(.\d+)?)/i)[2] : false;
            },
            escapeRegExChars: function(str) {
                return str.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&");
            },
            isNumber: function(obj) {
                return typeof obj === "number";
            },
            isUndefined: function(obj) {
                return typeof obj === "undefined";
            },
            toStr: function toStr(s) {
                return _.isUndefined(s) || s === null ? "" : s + "";
            },
            every: function(obj, test) {
                var result = true;
                if (!obj) {
                    return result;
                }
                _.each(obj, function(val, key) {
                    if (!(result = test.call(null, val, key, obj))) {
                        return false;
                    }
                });
                return !!result;
            },
            getUniqueId: function() {
                var counter = 0;
                return function() {
                    return counter++;
                };
            }(),
            templatify: function templatify(obj) {
                return _.isFunction(obj) ? obj : template;
                function template() {
                    return String(obj);
                }
            },
            defer: function(fn) {
                setTimeout(fn, 0);
            },
            noop: function() {}
        };
    _.isArray = Array.isArray;
    _.isFunction = function(obj) {
        return typeof obj === "function";
    };
    _.bind = function(fn, context) {
        var args = Array.prototype.slice.call(arguments, 2);
        if (args.length) {
            return function() {
                return fn.apply(context, args.concat(Array.prototype.slice.call(arguments)));
            };
        }
        return fn.bind(context);
    };
    _.each = function(collection, cb) {
        each(collection, function(index, value) {
            return cb(value, index);
        });
    };
    _.map = function(array, cb) {
        var result = [], i, len, value;
        if (!array) {
            return result;
        }
        for (i = 0, len = array.length; i < len; i++) {
            value = cb(array[i], i);
            if (value === null || typeof value === "undefined") {
                continue;
            }
            if (Array.isArray(value)) {
                result.push.apply(result, value);
            } else {
                result.push(value);
            }
        }
        return result;
    };
    _.mixin = function(target) {
        var i, source, key;
        for (i = 1; i < arguments.length; i++) {
            source = arguments[i];
            if (!source) {
                continue;
            }
            for (key in source) {
                if (hasOwn(source, key)) {
                    target[key] = source[key];
                }
            }
        }
        return target;
    };
    function error(message) {
        throw new Error(message);
    }
    function assignStyle(el, styles) {
        for (var key in styles) {
            if (hasOwn(styles, key)) {
                el.style[key] = styles[key];
            }
        }
    }
    function setHtml(el, html) {
        if (typeof html === "string") {
            el.innerHTML = html;
        } else if (html) {
            el.appendChild(html);
        }
    }
    function parseHtml(html) {
        var container = document.createElement("div");
        container.innerHTML = html;
        return container.firstChild;
    }
    function nodesFromHtml(html) {
        var container = document.createElement("div");
        container.innerHTML = html;
        return Array.prototype.slice.call(container.childNodes);
    }
    function prependHtml(el, html) {
        var nodes = nodesFromHtml(html);
        var first = el.firstChild;
        for (var i = 0; i < nodes.length; i++) {
            el.insertBefore(nodes[i], first);
        }
    }
    function appendHtml(el, html) {
        var nodes = nodesFromHtml(html);
        for (var i = 0; i < nodes.length; i++) {
            el.appendChild(nodes[i]);
        }
    }
    function closestWithClass(el, className, boundary) {
        while (el && el !== boundary) {
            if (el.nodeType === 1 && (" " + el.className + " ").indexOf(" " + className + " ") !== -1) {
                return el;
            }
            el = el.parentNode;
        }
        return null;
    }
    var html = function() {
        return {
            wrapper: '<span class="twitter-typeahead"></span>',
            dropdown: '<span class="tt-dropdown-menu"></span>',
            dataset: '<div class="tt-dataset-%CLASS%"></div>',
            suggestions: '<span class="tt-suggestions"></span>',
            suggestion: '<div class="tt-suggestion"></div>'
        };
    }();
    var css = function() {
        "use strict";
        var css = {
            wrapper: {
                position: "relative",
                display: "inline-block"
            },
            hint: {
                position: "absolute",
                top: "0",
                left: "0",
                borderColor: "transparent",
                boxShadow: "none",
                opacity: "1"
            },
            input: {
                position: "relative",
                verticalAlign: "top",
                backgroundColor: "transparent"
            },
            inputWithNoHint: {
                position: "relative",
                verticalAlign: "top"
            },
            dropdown: {
                position: "absolute",
                top: "100%",
                left: "0",
                zIndex: "100",
                display: "none"
            },
            suggestions: {
                display: "block"
            },
            suggestion: {
                whiteSpace: "nowrap",
                cursor: "pointer"
            },
            suggestionChild: {
                whiteSpace: "normal"
            },
            ltr: {
                left: "0",
                right: "auto"
            },
            rtl: {
                left: "auto",
                right: " 0"
            }
        };
        if (_.isMsie()) {
            _.mixin(css.input, {
                backgroundImage: "url(data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7)"
            });
        }
        if (_.isMsie() && _.isMsie() <= 7) {
            _.mixin(css.input, {
                marginTop: "-1px"
            });
        }
        return css;
    }();
    var EventBus = function() {
        "use strict";
        var namespace = "typeahead:";
        function EventBus(o) {
            if (!o || !o.el) {
                error("EventBus initialized without el");
            }
            this.el = o.el;
            this.listeners = {};
        }
        _.mixin(EventBus.prototype, {
            trigger: function(type) {
                var args = [].slice.call(arguments, 1);
                var event;
                if (typeof CustomEvent === "function") {
                    event = new CustomEvent(namespace + type, {
                        detail: args
                    });
                } else {
                    event = document.createEvent("CustomEvent");
                    event.initCustomEvent(namespace + type, false, false, args);
                }
                this.el.dispatchEvent(event);
            },
            on: function(type, cb, context) {
                var that = this;
                var eventName = namespace + type;
                var listener = function(event) {
                    cb.apply(context || that.el, [ event ].concat(event.detail || []));
                };
                this.listeners[eventName] = this.listeners[eventName] || [];
                this.listeners[eventName].push({
                    cb: cb,
                    listener: listener
                });
                this.el.addEventListener(eventName, listener);
                return this;
            },
            off: function(type) {
                var eventName = namespace + type;
                var entries = this.listeners[eventName] || [];
                for (var i = 0; i < entries.length; i++) {
                    this.el.removeEventListener(eventName, entries[i].listener);
                }
                delete this.listeners[eventName];
                return this;
            }
        });
        return EventBus;
    }();
    var EventEmitter = function() {
        "use strict";
        var splitter = /\s+/, nextTick = getNextTick();
        return {
            onSync: onSync,
            onAsync: onAsync,
            off: off,
            trigger: trigger
        };
        function on(method, types, cb, context) {
            var type;
            if (!cb) {
                return this;
            }
            types = types.split(splitter);
            cb = context ? bindContext(cb, context) : cb;
            this._callbacks = this._callbacks || {};
            while (type = types.shift()) {
                this._callbacks[type] = this._callbacks[type] || {
                    sync: [],
                    async: []
                };
                this._callbacks[type][method].push(cb);
            }
            return this;
        }
        function onAsync(types, cb, context) {
            return on.call(this, "async", types, cb, context);
        }
        function onSync(types, cb, context) {
            return on.call(this, "sync", types, cb, context);
        }
        function off(types) {
            var type;
            if (!this._callbacks) {
                return this;
            }
            types = types.split(splitter);
            while (type = types.shift()) {
                delete this._callbacks[type];
            }
            return this;
        }
        function trigger(types) {
            var type, callbacks, args, syncFlush, asyncFlush;
            if (!this._callbacks) {
                return this;
            }
            types = types.split(splitter);
            args = [].slice.call(arguments, 1);
            while ((type = types.shift()) && (callbacks = this._callbacks[type])) {
                syncFlush = getFlush(callbacks.sync, this, [ type ].concat(args));
                asyncFlush = getFlush(callbacks.async, this, [ type ].concat(args));
                syncFlush() && nextTick(asyncFlush);
            }
            return this;
        }
        function getFlush(callbacks, context, args) {
            return flush;
            function flush() {
                var cancelled;
                for (var i = 0, len = callbacks.length; !cancelled && i < len; i += 1) {
                    cancelled = callbacks[i].apply(context, args) === false;
                }
                return !cancelled;
            }
        }
        function getNextTick() {
            var nextTickFn;
            if (window.setImmediate) {
                nextTickFn = function nextTickSetImmediate(fn) {
                    setImmediate(function() {
                        fn();
                    });
                };
            } else {
                nextTickFn = function nextTickSetTimeout(fn) {
                    setTimeout(function() {
                        fn();
                    }, 0);
                };
            }
            return nextTickFn;
        }
        function bindContext(fn, context) {
            return fn.bind ? fn.bind(context) : function() {
                fn.apply(context, [].slice.call(arguments, 0));
            };
        }
    }();
    var highlight = function(doc) {
        "use strict";
        var defaults = {
            node: null,
            pattern: null,
            tagName: "strong",
            className: null,
            wordsOnly: false,
            caseSensitive: false
        };
        return function hightlight(o) {
            var regex;
            o = _.mixin({}, defaults, o);
            if (!o.node || !o.pattern) {
                return;
            }
            o.pattern = _.isArray(o.pattern) ? o.pattern : [ o.pattern ];
            regex = getRegex(o.pattern, o.caseSensitive, o.wordsOnly);
            traverse(o.node, hightlightTextNode);
            function hightlightTextNode(textNode) {
                var match, patternNode, wrapperNode;
                if (match = regex.exec(textNode.data)) {
                    wrapperNode = doc.createElement(o.tagName);
                    o.className && (wrapperNode.className = o.className);
                    patternNode = textNode.splitText(match.index);
                    patternNode.splitText(match[0].length);
                    wrapperNode.appendChild(patternNode.cloneNode(true));
                    textNode.parentNode.replaceChild(wrapperNode, patternNode);
                }
                return !!match;
            }
            function traverse(el, hightlightTextNode) {
                var childNode, TEXT_NODE_TYPE = 3;
                for (var i = 0; i < el.childNodes.length; i++) {
                    childNode = el.childNodes[i];
                    if (childNode.nodeType === TEXT_NODE_TYPE) {
                        i += hightlightTextNode(childNode) ? 1 : 0;
                    } else {
                        traverse(childNode, hightlightTextNode);
                    }
                }
            }
        };
        function getRegex(patterns, caseSensitive, wordsOnly) {
            var escapedPatterns = [], regexStr;
            for (var i = 0, len = patterns.length; i < len; i++) {
                escapedPatterns.push(_.escapeRegExChars(patterns[i]));
            }
            regexStr = wordsOnly ? "\\b(" + escapedPatterns.join("|") + ")\\b" : "(" + escapedPatterns.join("|") + ")";
            return caseSensitive ? new RegExp(regexStr) : new RegExp(regexStr, "i");
        }
    }(typeof document !== "undefined" ? document : null);
    var Input = function() {
        "use strict";
        var specialKeyCodeMap;
        specialKeyCodeMap = {
            9: "tab",
            27: "esc",
            37: "left",
            39: "right",
            13: "enter",
            38: "up",
            40: "down"
        };
        function Input(o) {
            var that = this, onBlur, onFocus, onKeydown, onInput, onFallbackInput;
            o = o || {};
            if (!o.input) {
                error("input is missing");
            }
            onBlur = _.bind(this._onBlur, this);
            onFocus = _.bind(this._onFocus, this);
            onKeydown = _.bind(this._onKeydown, this);
            onInput = _.bind(this._onInput, this);
            this.hint = o.hint || null;
            this.input = o.input;
            this.listeners = [];
            this.input.addEventListener("blur", onBlur);
            this.input.addEventListener("focus", onFocus);
            this.input.addEventListener("keydown", onKeydown);
            this.listeners.push([ "blur", onBlur ], [ "focus", onFocus ], [ "keydown", onKeydown ]);
            if (!this.hint) {
                this.setHint = this.getHint = this.clearHint = this.clearHintIfInvalid = _.noop;
            }
            if (!_.isMsie()) {
                this.input.addEventListener("input", onInput);
                this.listeners.push([ "input", onInput ]);
            } else {
                onFallbackInput = function(e) {
                    if (specialKeyCodeMap[e.which || e.keyCode]) {
                        return;
                    }
                    _.defer(_.bind(that._onInput, that, e));
                };
                this.input.addEventListener("keydown", onFallbackInput);
                this.input.addEventListener("keypress", onFallbackInput);
                this.input.addEventListener("cut", onFallbackInput);
                this.input.addEventListener("paste", onFallbackInput);
                this.listeners.push([ "keydown", onFallbackInput ], [ "keypress", onFallbackInput ], [ "cut", onFallbackInput ], [ "paste", onFallbackInput ]);
            }
            this.query = this.input.value;
            this.overflowHelper = buildOverflowHelper(this.input);
        }
        Input.normalizeQuery = function(str) {
            return (str || "").replace(/^\s*/g, "").replace(/\s{2,}/g, " ");
        };
        _.mixin(Input.prototype, EventEmitter, {
            _onBlur: function onBlur() {
                this.resetInputValue();
                this.trigger("blurred");
            },
            _onFocus: function onFocus() {
                this.trigger("focused");
            },
            _onKeydown: function onKeydown(e) {
                var keyName = specialKeyCodeMap[e.which || e.keyCode];
                this._managePreventDefault(keyName, e);
                if (keyName && this._shouldTrigger(keyName, e)) {
                    this.trigger(keyName + "Keyed", e);
                }
            },
            _onInput: function onInput() {
                this._checkInputValue();
            },
            _managePreventDefault: function managePreventDefault(keyName, e) {
                var preventDefault, hintValue, inputValue;
                switch (keyName) {
                  case "tab":
                    hintValue = this.getHint();
                    inputValue = this.getInputValue();
                    preventDefault = hintValue && hintValue !== inputValue && !withModifier(e);
                    break;

                  case "up":
                  case "down":
                    preventDefault = !withModifier(e);
                    break;

                  default:
                    preventDefault = false;
                }
                preventDefault && e.preventDefault();
            },
            _shouldTrigger: function shouldTrigger(keyName, e) {
                var trigger;
                switch (keyName) {
                  case "tab":
                    trigger = !withModifier(e);
                    break;

                  default:
                    trigger = true;
                }
                return trigger;
            },
            _checkInputValue: function checkInputValue() {
                var inputValue, areEquivalent, hasDifferentWhitespace;
                inputValue = this.getInputValue();
                areEquivalent = areQueriesEquivalent(inputValue, this.query);
                hasDifferentWhitespace = areEquivalent ? this.query.length !== inputValue.length : false;
                this.query = inputValue;
                if (!areEquivalent) {
                    this.trigger("queryChanged", this.query);
                } else if (hasDifferentWhitespace) {
                    this.trigger("whitespaceChanged", this.query);
                }
            },
            focus: function focus() {
                this.input.focus();
            },
            blur: function blur() {
                this.input.blur();
            },
            getQuery: function getQuery() {
                return this.query;
            },
            setQuery: function setQuery(query) {
                this.query = query;
            },
            getInputValue: function getInputValue() {
                return this.input.value;
            },
            setInputValue: function setInputValue(value, silent) {
                this.input.value = value;
                silent ? this.clearHint() : this._checkInputValue();
            },
            resetInputValue: function resetInputValue() {
                this.setInputValue(this.query, true);
            },
            getHint: function getHint() {
                return this.hint ? this.hint.value : "";
            },
            setHint: function setHint(value) {
                if (this.hint) {
                    this.hint.value = value;
                }
            },
            clearHint: function clearHint() {
                this.setHint("");
            },
            clearHintIfInvalid: function clearHintIfInvalid() {
                var val, hint, valIsPrefixOfHint, isValid;
                val = this.getInputValue();
                hint = this.getHint();
                valIsPrefixOfHint = val !== hint && hint.indexOf(val) === 0;
                isValid = val !== "" && valIsPrefixOfHint && !this.hasOverflow();
                !isValid && this.clearHint();
            },
            getLanguageDirection: function getLanguageDirection() {
                return (getComputedStyle(this.input).direction || "ltr").toLowerCase();
            },
            hasOverflow: function hasOverflow() {
                var constraint = this.input.clientWidth - 2;
                this.overflowHelper.textContent = this.getInputValue();
                return this.overflowHelper.getBoundingClientRect().width >= constraint;
            },
            isCursorAtEnd: function() {
                var valueLength, selectionStart, range;
                valueLength = this.input.value.length;
                selectionStart = this.input.selectionStart;
                if (_.isNumber(selectionStart)) {
                    return selectionStart === valueLength;
                } else if (document.selection) {
                    range = document.selection.createRange();
                    range.moveStart("character", -valueLength);
                    return valueLength === range.text.length;
                }
                return true;
            },
            destroy: function destroy() {
                var i;
                for (i = 0; i < this.listeners.length; i++) {
                    this.input.removeEventListener(this.listeners[i][0], this.listeners[i][1]);
                }
                this.listeners = [];
                if (this.overflowHelper && this.overflowHelper.parentNode) {
                    this.overflowHelper.parentNode.removeChild(this.overflowHelper);
                }
                this.hint = this.input = this.overflowHelper = null;
            }
        });
        return Input;
        function buildOverflowHelper(input) {
            var helper = document.createElement("pre");
            var style = getComputedStyle(input);
            helper.setAttribute("aria-hidden", "true");
            helper.style.position = "absolute";
            helper.style.visibility = "hidden";
            helper.style.whiteSpace = "pre";
            helper.style.fontFamily = style.fontFamily;
            helper.style.fontSize = style.fontSize;
            helper.style.fontStyle = style.fontStyle;
            helper.style.fontVariant = style.fontVariant;
            helper.style.fontWeight = style.fontWeight;
            helper.style.wordSpacing = style.wordSpacing;
            helper.style.letterSpacing = style.letterSpacing;
            helper.style.textIndent = style.textIndent;
            helper.style.textRendering = style.textRendering;
            helper.style.textTransform = style.textTransform;
            input.parentNode.insertBefore(helper, input.nextSibling);
            return helper;
        }
        function areQueriesEquivalent(a, b) {
            return Input.normalizeQuery(a) === Input.normalizeQuery(b);
        }
        function withModifier(e) {
            return e.altKey || e.ctrlKey || e.metaKey || e.shiftKey;
        }
    }();
    var Dataset = function() {
        "use strict";
        var datasetKey = "__ttDataset", valueKey = "__ttValue", datumKey = "__ttDatum";
        function Dataset(o) {
            o = o || {};
            o.templates = o.templates || {};
            if (!o.source) {
                error("missing source");
            }
            if (o.name && !isValidName(o.name)) {
                error("invalid dataset name: " + o.name);
            }
            this.query = null;
            this.highlight = !!o.highlight;
            this.name = o.name || _.getUniqueId();
            this.source = o.source;
            this.displayFn = getDisplayFn(o.display || o.displayKey);
            this.templates = getTemplates(o.templates, this.displayFn);
            this.el = parseHtml(html.dataset.replace("%CLASS%", this.name));
        }
        Dataset.extractDatasetName = function extractDatasetName(el) {
            return el ? el[datasetKey] : undefined;
        };
        Dataset.extractValue = function extractDatum(el) {
            return el ? el[valueKey] : undefined;
        };
        Dataset.extractDatum = function extractDatum(el) {
            return el ? el[datumKey] : undefined;
        };
        _.mixin(Dataset.prototype, EventEmitter, {
            _render: function render(query, suggestions) {
                if (!this.el) {
                    return;
                }
                var that = this, hasSuggestions;
                while (this.el.firstChild) {
                    this.el.removeChild(this.el.firstChild);
                }
                hasSuggestions = suggestions && suggestions.length;
                if (!hasSuggestions && this.templates.empty) {
                    setHtml(this.el, getEmptyHtml());
                    this.templates.header && prependHtml(this.el, getHeaderHtml());
                    this.templates.footer && appendHtml(this.el, getFooterHtml());
                } else if (hasSuggestions) {
                    setHtml(this.el, getSuggestionsHtml());
                    this.templates.header && prependHtml(this.el, getHeaderHtml());
                    this.templates.footer && appendHtml(this.el, getFooterHtml());
                }
                this.trigger("rendered");
                function getEmptyHtml() {
                    return that.templates.empty({
                        query: query,
                        isEmpty: true
                    });
                }
                function getSuggestionsHtml() {
                    var suggestionsEl = parseHtml(html.suggestions), nodes;
                    assignStyle(suggestionsEl, css.suggestions);
                    nodes = _.map(suggestions, getSuggestionNode);
                    for (var i = 0; i < nodes.length; i++) {
                        suggestionsEl.appendChild(nodes[i]);
                    }
                    that.highlight && highlight({
                        className: "tt-highlight",
                        node: suggestionsEl,
                        pattern: query
                    });
                    return suggestionsEl;
                    function getSuggestionNode(suggestion) {
                        var el = parseHtml(html.suggestion);
                        var children, i;
                        setHtml(el, that.templates.suggestion(suggestion));
                        el[datasetKey] = that.name;
                        el[valueKey] = that.displayFn(suggestion);
                        el[datumKey] = suggestion;
                        children = el.children;
                        for (i = 0; i < children.length; i++) {
                            assignStyle(children[i], css.suggestionChild);
                        }
                        return el;
                    }
                }
                function getHeaderHtml() {
                    return that.templates.header({
                        query: query,
                        isEmpty: !hasSuggestions
                    });
                }
                function getFooterHtml() {
                    return that.templates.footer({
                        query: query,
                        isEmpty: !hasSuggestions
                    });
                }
            },
            getRoot: function getRoot() {
                return this.el;
            },
            update: function update(query) {
                var that = this;
                this.query = query;
                this.canceled = false;
                this.source(query, render);
                function render(suggestions) {
                    if (!that.canceled && query === that.query) {
                        that._render(query, suggestions);
                    }
                }
            },
            cancel: function cancel() {
                this.canceled = true;
            },
            clear: function clear() {
                this.cancel();
                if (!this.el) {
                    return;
                }
                while (this.el.firstChild) {
                    this.el.removeChild(this.el.firstChild);
                }
                this.trigger("rendered");
            },
            isEmpty: function isEmpty() {
                return !this.el || !this.el.firstChild;
            },
            destroy: function destroy() {
                this.el = null;
            }
        });
        return Dataset;
        function getDisplayFn(display) {
            display = display || "value";
            return _.isFunction(display) ? display : displayFn;
            function displayFn(obj) {
                return obj[display];
            }
        }
        function getTemplates(templates, displayFn) {
            return {
                empty: templates.empty && _.templatify(templates.empty),
                header: templates.header && _.templatify(templates.header),
                footer: templates.footer && _.templatify(templates.footer),
                suggestion: templates.suggestion || suggestionTemplate
            };
            function suggestionTemplate(context) {
                return "<p>" + displayFn(context) + "</p>";
            }
        }
        function isValidName(str) {
            return /^[_a-zA-Z0-9-]+$/.test(str);
        }
    }();
    var Dropdown = function() {
        "use strict";
        function Dropdown(o) {
            var that = this;
            o = o || {};
            if (!o.menu) {
                error("menu is required");
            }
            this.isOpen = false;
            this.isEmpty = true;
            this.hoveredSuggestion = null;
            this.datasets = _.map(o.datasets, initializeDataset);
            this.menu = o.menu;
            this._onClick = _.bind(this._onSuggestionClick, this);
            this._onMouseOver = _.bind(this._onSuggestionMouseEnter, this);
            this._onMouseOut = _.bind(this._onSuggestionMouseLeave, this);
            this.menu.addEventListener("click", this._onClick);
            this.menu.addEventListener("mouseover", this._onMouseOver);
            this.menu.addEventListener("mouseout", this._onMouseOut);
            _.each(this.datasets, function(dataset) {
                that.menu.appendChild(dataset.getRoot());
                dataset.onSync("rendered", that._onRendered, that);
            });
        }
        _.mixin(Dropdown.prototype, EventEmitter, {
            _onSuggestionClick: function onSuggestionClick(e) {
                var suggestion = closestWithClass(e.target, "tt-suggestion", this.menu);
                if (suggestion) {
                    this.trigger("suggestionClicked", suggestion);
                }
            },
            _onSuggestionMouseEnter: function onSuggestionMouseEnter(e) {
                var suggestion = closestWithClass(e.target, "tt-suggestion", this.menu);
                if (suggestion && suggestion !== this.hoveredSuggestion) {
                    this.hoveredSuggestion = suggestion;
                    this._removeCursor();
                    this._setCursor(suggestion, true);
                }
            },
            _onSuggestionMouseLeave: function onSuggestionMouseLeave(e) {
                var suggestion = closestWithClass(e.relatedTarget, "tt-suggestion", this.menu);
                if (!suggestion) {
                    this.hoveredSuggestion = null;
                    this._removeCursor();
                }
            },
            _onRendered: function onRendered() {
                this.isEmpty = _.every(this.datasets, isDatasetEmpty);
                this.isEmpty ? this._hide() : this.isOpen && this._show();
                this.trigger("datasetRendered");
                function isDatasetEmpty(dataset) {
                    return dataset.isEmpty();
                }
            },
            _hide: function() {
                this.menu.style.display = "none";
            },
            _show: function() {
                this.menu.style.display = "block";
            },
            _getSuggestions: function getSuggestions() {
                if (!this.menu) {
                    return [];
                }
                return Array.prototype.slice.call(this.menu.querySelectorAll(".tt-suggestion"));
            },
            _getCursor: function getCursor() {
                return this.menu ? this.menu.querySelector(".tt-cursor") : null;
            },
            _setCursor: function setCursor(el, silent) {
                if (!el) {
                    return;
                }
                el.classList.add("tt-cursor");
                !silent && this.trigger("cursorMoved");
            },
            _removeCursor: function removeCursor() {
                var cursor = this._getCursor();
                if (cursor) {
                    cursor.classList.remove("tt-cursor");
                }
            },
            _moveCursor: function moveCursor(increment) {
                var suggestions, oldCursor, newCursorIndex, newCursor;
                if (!this.isOpen) {
                    return;
                }
                oldCursor = this._getCursor();
                suggestions = this._getSuggestions();
                this._removeCursor();
                newCursorIndex = suggestions.indexOf(oldCursor) + increment;
                newCursorIndex = (newCursorIndex + 1) % (suggestions.length + 1) - 1;
                if (newCursorIndex === -1) {
                    this.trigger("cursorRemoved");
                    return;
                } else if (newCursorIndex < -1) {
                    newCursorIndex = suggestions.length - 1;
                }
                newCursor = suggestions[newCursorIndex];
                this._setCursor(newCursor);
                this._ensureVisible(newCursor);
            },
            _ensureVisible: function ensureVisible(el) {
                var elRect, menuRect, elTop, elBottom, menuScrollTop, menuHeight;
                elRect = el.getBoundingClientRect();
                menuRect = this.menu.getBoundingClientRect();
                menuScrollTop = this.menu.scrollTop;
                elTop = elRect.top - menuRect.top + menuScrollTop;
                elBottom = elTop + elRect.height;
                menuHeight = this.menu.clientHeight;
                if (elTop < menuScrollTop) {
                    this.menu.scrollTop = elTop;
                } else if (menuScrollTop + menuHeight < elBottom) {
                    this.menu.scrollTop = elBottom - menuHeight;
                }
            },
            close: function close() {
                if (this.isOpen) {
                    this.isOpen = false;
                    this._removeCursor();
                    this._hide();
                    this.trigger("closed");
                }
            },
            open: function open() {
                if (!this.isOpen) {
                    this.isOpen = true;
                    !this.isEmpty && this._show();
                    this.trigger("opened");
                }
            },
            setLanguageDirection: function setLanguageDirection(dir) {
                assignStyle(this.menu, dir === "ltr" ? css.ltr : css.rtl);
            },
            moveCursorUp: function moveCursorUp() {
                this._moveCursor(-1);
            },
            moveCursorDown: function moveCursorDown() {
                this._moveCursor(+1);
            },
            getDatumForSuggestion: function getDatumForSuggestion(el) {
                var datum = null;
                if (el) {
                    datum = {
                        raw: Dataset.extractDatum(el),
                        value: Dataset.extractValue(el),
                        datasetName: Dataset.extractDatasetName(el)
                    };
                }
                return datum;
            },
            getDatumForCursor: function getDatumForCursor() {
                return this.getDatumForSuggestion(this._getCursor());
            },
            getDatumForTopSuggestion: function getDatumForTopSuggestion() {
                return this.getDatumForSuggestion(this._getSuggestions()[0]);
            },
            update: function update(query) {
                _.each(this.datasets, updateDataset);
                function updateDataset(dataset) {
                    dataset.update(query);
                }
            },
            empty: function empty() {
                _.each(this.datasets, clearDataset);
                this.isEmpty = true;
                function clearDataset(dataset) {
                    dataset.clear();
                }
            },
            isVisible: function isVisible() {
                return this.isOpen && !this.isEmpty;
            },
            destroy: function destroy() {
                this.menu.removeEventListener("click", this._onClick);
                this.menu.removeEventListener("mouseover", this._onMouseOver);
                this.menu.removeEventListener("mouseout", this._onMouseOut);
                this.menu = null;
                _.each(this.datasets, destroyDataset);
                function destroyDataset(dataset) {
                    dataset.destroy();
                }
            }
        });
        return Dropdown;
        function initializeDataset(oDataset) {
            return new Dataset(oDataset);
        }
    }();
    var Typeahead = function() {
        "use strict";
        var attrsKey = "ttAttrs";
        function Typeahead(o) {
            var menu, input, hint, onInputBlur, onMenuMouseDown;
            o = o || {};
            if (!o.input) {
                error("missing input");
            }
            this.isActivated = false;
            this.autoselect = !!o.autoselect;
            this.minLength = _.isNumber(o.minLength) ? o.minLength : 1;
            this.node = buildDom(o.input, o.withHint);
            menu = this.node.querySelector(".tt-dropdown-menu");
            input = this.node.querySelector(".tt-input");
            hint = this.node.querySelector(".tt-hint");
            this.menu = menu;
            this.inputEl = input;
            this.hintEl = hint;
            onInputBlur = function(e) {
                var active = document.activeElement;
                var isActive = active === menu;
                var hasActive = menu.contains(active);
                if (_.isMsie() && (isActive || hasActive)) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    _.defer(function() {
                        input.focus();
                    });
                }
            };
            onMenuMouseDown = function(e) {
                e.preventDefault();
            };
            this._onInputBlur = onInputBlur;
            this._onMenuMouseDown = onMenuMouseDown;
            input.addEventListener("blur", onInputBlur);
            menu.addEventListener("mousedown", onMenuMouseDown);
            this.eventBus = o.eventBus || new EventBus({
                el: input
            });
            this.dropdown = new Dropdown({
                menu: menu,
                datasets: o.datasets
            }).onSync("suggestionClicked", this._onSuggestionClicked, this).onSync("cursorMoved", this._onCursorMoved, this).onSync("cursorRemoved", this._onCursorRemoved, this).onSync("opened", this._onOpened, this).onSync("closed", this._onClosed, this).onAsync("datasetRendered", this._onDatasetRendered, this);
            this.input = new Input({
                input: input,
                hint: hint
            }).onSync("focused", this._onFocused, this).onSync("blurred", this._onBlurred, this).onSync("enterKeyed", this._onEnterKeyed, this).onSync("tabKeyed", this._onTabKeyed, this).onSync("escKeyed", this._onEscKeyed, this).onSync("upKeyed", this._onUpKeyed, this).onSync("downKeyed", this._onDownKeyed, this).onSync("leftKeyed", this._onLeftKeyed, this).onSync("rightKeyed", this._onRightKeyed, this).onSync("queryChanged", this._onQueryChanged, this).onSync("whitespaceChanged", this._onWhitespaceChanged, this);
            this._setLanguageDirection();
        }
        _.mixin(Typeahead.prototype, {
            _onSuggestionClicked: function onSuggestionClicked(type, $el) {
                var datum;
                if (datum = this.dropdown.getDatumForSuggestion($el)) {
                    this._select(datum);
                }
            },
            _onCursorMoved: function onCursorMoved() {
                var datum = this.dropdown.getDatumForCursor();
                this.input.setInputValue(datum.value, true);
                this.eventBus.trigger("cursorchanged", datum.raw, datum.datasetName);
            },
            _onCursorRemoved: function onCursorRemoved() {
                this.input.resetInputValue();
                this._updateHint();
            },
            _onDatasetRendered: function onDatasetRendered() {
                if (!this.dropdown) {
                    return;
                }
                this._updateHint();
            },
            _onOpened: function onOpened() {
                this._updateHint();
                this.eventBus.trigger("opened");
            },
            _onClosed: function onClosed() {
                this.input.clearHint();
                this.eventBus.trigger("closed");
            },
            _onFocused: function onFocused() {
                this.isActivated = true;
                this.dropdown.open();
            },
            _onBlurred: function onBlurred() {
                this.isActivated = false;
                this.dropdown.empty();
                this.dropdown.close();
            },
            _onEnterKeyed: function onEnterKeyed(type, $e) {
                var cursorDatum, topSuggestionDatum;
                cursorDatum = this.dropdown.getDatumForCursor();
                topSuggestionDatum = this.dropdown.getDatumForTopSuggestion();
                if (cursorDatum) {
                    this._select(cursorDatum);
                    $e.preventDefault();
                } else if (this.autoselect && topSuggestionDatum) {
                    this._select(topSuggestionDatum);
                    $e.preventDefault();
                }
            },
            _onTabKeyed: function onTabKeyed(type, $e) {
                var datum;
                if (datum = this.dropdown.getDatumForCursor()) {
                    this._select(datum);
                    $e.preventDefault();
                } else {
                    this._autocomplete(true);
                }
            },
            _onEscKeyed: function onEscKeyed() {
                this.dropdown.close();
                this.input.resetInputValue();
            },
            _onUpKeyed: function onUpKeyed() {
                var query = this.input.getQuery();
                this.dropdown.isEmpty && query.length >= this.minLength ? this.dropdown.update(query) : this.dropdown.moveCursorUp();
                this.dropdown.open();
            },
            _onDownKeyed: function onDownKeyed() {
                var query = this.input.getQuery();
                this.dropdown.isEmpty && query.length >= this.minLength ? this.dropdown.update(query) : this.dropdown.moveCursorDown();
                this.dropdown.open();
            },
            _onLeftKeyed: function onLeftKeyed() {
                this.dir === "rtl" && this._autocomplete();
            },
            _onRightKeyed: function onRightKeyed() {
                this.dir === "ltr" && this._autocomplete();
            },
            _onQueryChanged: function onQueryChanged(e, query) {
                this.input.clearHintIfInvalid();
                query.length >= this.minLength ? this.dropdown.update(query) : this.dropdown.empty();
                this.dropdown.open();
                this._setLanguageDirection();
            },
            _onWhitespaceChanged: function onWhitespaceChanged() {
                this._updateHint();
                this.dropdown.open();
            },
            _setLanguageDirection: function setLanguageDirection() {
                var dir;
                if (this.dir !== (dir = this.input.getLanguageDirection())) {
                    this.dir = dir;
                    this.node.style.direction = dir;
                    this.dropdown.setLanguageDirection(dir);
                }
            },
            _updateHint: function updateHint() {
                var datum, val, query, escapedQuery, frontMatchRegEx, match;
                datum = this.dropdown.getDatumForTopSuggestion();
                if (datum && this.dropdown.isVisible() && !this.input.hasOverflow()) {
                    val = this.input.getInputValue();
                    query = Input.normalizeQuery(val);
                    escapedQuery = _.escapeRegExChars(query);
                    frontMatchRegEx = new RegExp("^(?:" + escapedQuery + ")(.+$)", "i");
                    match = frontMatchRegEx.exec(datum.value);
                    match ? this.input.setHint(val + match[1]) : this.input.clearHint();
                } else {
                    this.input.clearHint();
                }
            },
            _autocomplete: function autocomplete(laxCursor) {
                var hint, query, isCursorAtEnd, datum;
                hint = this.input.getHint();
                query = this.input.getQuery();
                isCursorAtEnd = laxCursor || this.input.isCursorAtEnd();
                if (hint && query !== hint && isCursorAtEnd) {
                    datum = this.dropdown.getDatumForTopSuggestion();
                    datum && this.input.setInputValue(datum.value);
                    this.eventBus.trigger("autocompleted", datum.raw, datum.datasetName);
                }
            },
            _select: function select(datum) {
                this.input.setQuery(datum.value);
                this.input.setInputValue(datum.value, true);
                this._setLanguageDirection();
                this.eventBus.trigger("selected", datum.raw, datum.datasetName);
                this.dropdown.close();
                _.defer(_.bind(this.dropdown.empty, this.dropdown));
            },
            open: function open() {
                this.dropdown.open();
            },
            close: function close() {
                this.dropdown.close();
            },
            setVal: function setVal(val) {
                val = _.toStr(val);
                if (this.isActivated) {
                    this.input.setInputValue(val);
                } else {
                    this.input.setQuery(val);
                    this.input.setInputValue(val, true);
                }
                this._setLanguageDirection();
            },
            getVal: function getVal() {
                return this.input.getQuery();
            },
            destroy: function destroy() {
                this.inputEl.removeEventListener("blur", this._onInputBlur);
                this.menu.removeEventListener("mousedown", this._onMenuMouseDown);
                this.input.destroy();
                this.dropdown.destroy();
                destroyDomStructure(this.node);
                this.node = this.menu = this.inputEl = this.hintEl = null;
            }
        });
        return Typeahead;
        function buildDom(input, withHint) {
            var wrapper, dropdown, hint;
            wrapper = parseHtml(html.wrapper);
            assignStyle(wrapper, css.wrapper);
            dropdown = parseHtml(html.dropdown);
            assignStyle(dropdown, css.dropdown);
            if (withHint) {
                hint = input.cloneNode(false);
                hint.value = "";
                assignStyle(hint, css.hint);
                assignStyle(hint, getBackgroundStyles(input));
                hint.classList.add("tt-hint");
                hint.removeAttribute("id");
                hint.removeAttribute("name");
                hint.removeAttribute("placeholder");
                hint.removeAttribute("required");
                hint.readOnly = true;
                hint.setAttribute("autocomplete", "off");
                hint.setAttribute("spellcheck", "false");
                hint.setAttribute("tabindex", "-1");
            }
            input.ttAttrs = {
                dir: input.hasAttribute("dir") ? input.getAttribute("dir") : undefined,
                autocomplete: input.hasAttribute("autocomplete") ? input.getAttribute("autocomplete") : undefined,
                spellcheck: input.hasAttribute("spellcheck") ? input.getAttribute("spellcheck") : undefined,
                style: input.hasAttribute("style") ? input.getAttribute("style") : undefined
            };
            input.classList.add("tt-input");
            input.setAttribute("autocomplete", "off");
            input.setAttribute("spellcheck", "false");
            assignStyle(input, withHint ? css.input : css.inputWithNoHint);
            try {
                !input.getAttribute("dir") && input.setAttribute("dir", "auto");
            } catch (e) {}
            input.parentNode.insertBefore(wrapper, input);
            wrapper.appendChild(input);
            if (hint) {
                wrapper.insertBefore(hint, input);
            }
            wrapper.appendChild(dropdown);
            return wrapper;
        }
        function getBackgroundStyles(el) {
            var style = getComputedStyle(el);
            return {
                backgroundAttachment: style.backgroundAttachment,
                backgroundClip: style.backgroundClip,
                backgroundColor: style.backgroundColor,
                backgroundImage: style.backgroundImage,
                backgroundOrigin: style.backgroundOrigin,
                backgroundPosition: style.backgroundPosition,
                backgroundRepeat: style.backgroundRepeat,
                backgroundSize: style.backgroundSize
            };
        }
        function destroyDomStructure(node) {
            var input = node.querySelector(".tt-input");
            if (input.ttAttrs) {
                _.each(input.ttAttrs, function(val, key) {
                    _.isUndefined(val) ? input.removeAttribute(key) : input.setAttribute(key, val);
                });
                delete input.ttAttrs;
            }
            input.classList.remove("tt-input");
            node.parentNode.insertBefore(input, node.nextSibling);
            node.parentNode.removeChild(node);
        }
    }();
    (function() {
        "use strict";
        var typeaheadKey = "ttTypeahead";
        function typeahead(input, o, datasets) {
            var eventBus, tt, controller, listeners;
            datasets = _.isArray(datasets) ? datasets : [].slice.call(arguments, 2);
            o = o || {};
            _.each(datasets, function(d) {
                d.highlight = !!o.highlight;
            });
            tt = new Typeahead({
                input: input,
                eventBus: eventBus = new EventBus({
                    el: input
                }),
                withHint: _.isUndefined(o.hint) ? true : !!o.hint,
                minLength: o.minLength,
                autoselect: o.autoselect,
                datasets: datasets
            });
            input[typeaheadKey] = tt;
            listeners = [];
            controller = {
                on: function(name, handler) {
                    if (name.indexOf("typeahead:") === 0) {
                        eventBus.on(name.substring("typeahead:".length), handler);
                    } else {
                        input.addEventListener(name, handler);
                        listeners.push([ name, handler ]);
                    }
                    return controller;
                },
                off: function(name, handler) {
                    if (name.indexOf("typeahead:") === 0) {
                        eventBus.off(name.substring("typeahead:".length));
                    } else {
                        input.removeEventListener(name, handler);
                    }
                    return controller;
                },
                open: function() {
                    tt.open();
                    return controller;
                },
                close: function() {
                    tt.close();
                    return controller;
                },
                val: function(newVal) {
                    if (!arguments.length) {
                        return tt.getVal();
                    }
                    tt.setVal(newVal);
                    return controller;
                },
                destroy: function() {
                    var i;
                    for (i = 0; i < listeners.length; i++) {
                        input.removeEventListener(listeners[i][0], listeners[i][1]);
                    }
                    listeners = [];
                    tt.destroy();
                    delete input[typeaheadKey];
                },
                typeahead: function(method) {
                    var args = [].slice.call(arguments, 1);
                    switch (method) {
                      case "open":
                        tt.open();
                        return controller;

                      case "close":
                        tt.close();
                        return controller;

                      case "val":
                        if (!args.length) {
                            return tt.getVal();
                        }
                        tt.setVal(args[0]);
                        return controller;

                      case "destroy":
                        controller.destroy();
                        return controller;

                      default:
                        return controller;
                    }
                }
            };
            return controller;
        }
        if (typeof globalThis !== "undefined") {
            globalThis.typeahead = typeahead;
        }
        if (typeof module !== "undefined" && module.exports) {
            module.exports = typeahead;
        }
        if (typeof define === "function" && define.amd) {
            define([], function() {
                return typeahead;
            });
        }
    })();
})(globalThis); // NOTE: Patched for ESM