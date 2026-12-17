import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { STACK_EDGES, STACK_GROUPS, STACK_NODES } from '../../../../data/portfolio.data';
import { SplitHeadingDirective } from '../../../../directives/split-heading.directive';
import { FrameService } from '../../../../services/frame.service';
import { InViewService } from '../../../../services/in-view.service';
import { PointerService } from '../../../../services/pointer.service';
import { SANS, clamp, fitCanvas, reducedMotion } from '../../../../utils/motion';

interface GraphNode {
  label: string;
  group: string;
  size: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

@Component({
  imports: [SplitHeadingDirective],
  selector: 'app-stack',
  styleUrl: './stack.scss',
  templateUrl: './stack.html',
})
export class Stack {
  private destroyRef = inject(DestroyRef);
  private frame = inject(FrameService);
  private pointer = inject(PointerService);
  private inView = inject(InViewService);

  canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  groups = STACK_GROUPS;
  label = `Graph of tools: ${STACK_NODES.map((node) => node.label).join(', ')}`;

  private colors = new Map(STACK_GROUPS.map((group) => [group.id, group.color]));
  private nodes: GraphNode[] = [];
  private dragging: GraphNode | null = null;
  private dragX = 0;
  private dragY = 0;
  private hovered = -1;
  private width = 0;
  private height = 0;

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvasRef().nativeElement;
      const reduceMotion = reducedMotion();
      let visible = false;

      this.inView.watch(canvas, (value) => (visible = value), this.destroyRef);

      const onDown = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.dragging = this.nodes.find((node) => Math.hypot(x - node.x, y - node.y) < 34) ?? null;
        if (!this.dragging) return;
        this.dragX = x;
        this.dragY = y;
        canvas.setPointerCapture(e.pointerId);
        e.preventDefault();
      };

      const onMove = (e: PointerEvent) => {
        if (!this.dragging) return;
        const rect = canvas.getBoundingClientRect();
        this.dragX = e.clientX - rect.left;
        this.dragY = e.clientY - rect.top;
      };

      const onUp = () => (this.dragging = null);

      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);

      const stop = this.frame.add(() => {
        if (visible) this.step(canvas, reduceMotion);
      });

      this.destroyRef.onDestroy(() => {
        stop();
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      });
    });
  }

  private init(width: number, height: number) {
    const angles = new Map(STACK_GROUPS.map((group) => [group.id, group.angle]));

    this.nodes = STACK_NODES.map((node) => {
      const angle = angles.get(node.group)! + (Math.random() - 0.5) * 0.8;
      const distance = Math.min(width, height) * (0.22 + Math.random() * 0.16);
      return {
        ...node,
        x: width / 2 + Math.cos(angle) * distance * 1.3,
        y: height / 2 + Math.sin(angle) * distance,
        vx: 0,
        vy: 0,
      };
    });
  }

  private step(canvas: HTMLCanvasElement, reduceMotion: boolean) {
    const { width, height, ratio } = fitCanvas(canvas);
    if (!width || !height) return;

    if (
      !this.nodes.length ||
      Math.abs(width - this.width) > 40 ||
      Math.abs(height - this.height) > 40
    ) {
      this.width = width;
      this.height = height;
      this.init(width, height);
    }

    const ctx = canvas.getContext('2d')!;
    const rect = canvas.getBoundingClientRect();
    const pointerX = this.pointer.x - rect.left;
    const pointerY = this.pointer.y - rect.top;
    const nodes = this.nodes;
    const small = width < 600;
    const repel = small ? 2200 : 4200;
    const linkLength = small ? 0.26 : 0.2;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        let dx = (a.x - b.x) * 0.6;
        let dy = a.y - b.y;
        const distSq = dx * dx + dy * dy + 0.01;
        const dist = Math.sqrt(distSq);
        let force = repel / distSq;

        dx /= dist;
        dy /= dist;
        if (dist < 70) force += (70 - dist) * 0.08;

        a.vx += dx * force;
        a.vy += dy * force;
        b.vx -= dx * force;
        b.vy -= dy * force;

        if (a.group === b.group && dist > width * 0.1) {
          a.vx -= dx * 0.15;
          a.vy -= dy * 0.15;
          b.vx += dx * 0.15;
          b.vy += dy * 0.15;
        }
      }
    }

    for (const [from, to] of STACK_EDGES) {
      const a = nodes[from];
      const b = nodes[to];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const pull = (dist - width * linkLength) * 0.0035;
      a.vx += (dx / dist) * pull;
      a.vy += (dy / dist) * pull;
      b.vx -= (dx / dist) * pull;
      b.vy -= (dy / dist) * pull;
    }

    this.hovered = -1;
    nodes.forEach((node, i) => {
      node.vx += (width / 2 - node.x) * 0.0016;
      node.vy += (height / 2 - node.y) * 0.0024;

      if (this.dragging === node) {
        node.x = this.dragX;
        node.y = this.dragY;
        node.vx = node.vy = 0;
      } else {
        node.vx *= 0.86;
        node.vy *= 0.86;
        node.x += clamp(node.vx, -8, 8);
        node.y += clamp(node.vy, -8, 8);
      }

      node.x = clamp(node.x, 50, width - 50);
      node.y = clamp(node.y, 24, height - 24);
      if (Math.hypot(pointerX - node.x, pointerY - node.y) < 30) this.hovered = i;
    });

    const hovered = this.hovered;
    const linked = new Set<number>();
    if (hovered >= 0) {
      STACK_EDGES.forEach(([from, to]) => {
        if (from === hovered) linked.add(to);
        if (to === hovered) linked.add(from);
      });
    }

    const hoverColor = hovered >= 0 ? this.colors.get(nodes[hovered].group)! : '';

    for (const [from, to] of STACK_EDGES) {
      const active = hovered < 0 || from === hovered || to === hovered;
      ctx.strokeStyle = active && hovered >= 0 ? hoverColor : '#2e312e';
      ctx.globalAlpha = active ? 1 : 0.25;
      ctx.lineWidth = active && hovered >= 0 ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(nodes[from].x, nodes[from].y);
      ctx.lineTo(nodes[to].x, nodes[to].y);
      ctx.stroke();
    }

    if (!reduceMotion) {
      const seconds = performance.now() / 1000;
      for (const [from, to] of STACK_EDGES) {
        const a = nodes[from];
        const b = nodes[to];
        const t = (seconds * 0.35 + from * 0.13 + to * 0.07) % 1;
        ctx.globalAlpha = hovered < 0 || from === hovered || to === hovered ? 0.9 : 0.15;
        ctx.fillStyle = this.colors.get(a.group)!;
        ctx.beginPath();
        ctx.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.font = `500 ${small ? 12 : 13}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    nodes.forEach((node, i) => {
      const active = hovered < 0 || i === hovered || linked.has(i);
      const color = this.colors.get(node.group)!;
      const pillWidth = ctx.measureText(node.label).width + 24 * node.size + 6;
      const pillHeight = 24 + 8 * node.size;

      ctx.globalAlpha = active ? 1 : 0.3;
      ctx.fillStyle = i === hovered ? color : '#181a18';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(
        node.x - pillWidth / 2,
        node.y - pillHeight / 2,
        pillWidth,
        pillHeight,
        pillHeight / 2,
      );
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = i === hovered ? '#0b0c0b' : '#ECE9E1';
      ctx.fillText(node.label, node.x, node.y + 1);
    });

    ctx.globalAlpha = 1;
    canvas.style.cursor = hovered >= 0 ? (this.dragging ? 'grabbing' : 'grab') : 'crosshair';
  }
}
