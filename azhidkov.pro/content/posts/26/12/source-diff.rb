# frozen_string_literal: true

require 'asciidoctor'
require 'rouge'

# [source,ruby,removed="2",added="4-6",changed="1,8"]
class SourceDiffHighlighter < Asciidoctor::SyntaxHighlighter.for('rouge')
  register_for 'rouge'

  COLORS = { 'removed' => '#ffb8b2', 'added' => '#dafbe1', 'changed' => '#fff8db' }.freeze

  def create_formatter(node, source, lang, opts)
    changes = {}
    COLORS.each_key do |kind|
      spec = node.attr(kind, nil, false)
      next unless spec

      node.resolve_lines_to_highlight(source, spec, opts[:start_line_number]).each do |line|
        changes[line] = kind
      end
    end
    return super if changes.empty?

    html = super(node, source, lang, opts.merge(number_lines: false, highlight_lines: nil))
    lines = DiffLines.new(html, changes, opts[:highlight_lines] || [])
    return lines unless opts[:number_lines]

    Asciidoctor::RougeExt::Formatters::HTMLTable.new(lines, start_line: opts[:start_line_number])
  end

  class DiffLines < Rouge::Formatter
    def initialize(html, changes, highlights)
      @html = html
      @changes = changes
      @highlights = highlights
    end

    def stream(tokens)
      number = 0
      token_lines(tokens) do |line|
        number += 1
        yield decorate(number, @html.format(line))
      end
    end

    def decorate(number, html)
      if (kind = @changes[number])
        %(<span class="diff-#{kind}" style="background-color: #{COLORS.fetch(kind)}">#{html}</span>\n)
      elsif @highlights.include?(number)
        %(<span class="hll">#{html}\n</span>)
      else
        "#{html}\n"
      end
    end
  end
end
